from __future__ import annotations

import argparse
import json
from itertools import combinations
from pathlib import Path

import numpy as np
from PIL import Image
from scipy import ndimage as ndi
from skimage import color


def load_rgb(path: Path) -> np.ndarray:
    return np.asarray(Image.open(path).convert("RGB"), dtype=np.float32) / 255.0


def largest_product_mask(rgb: np.ndarray) -> np.ndarray:
    rough = np.min(rgb, axis=2) < 0.94
    rough = ndi.binary_closing(rough, iterations=3)
    labels, count = ndi.label(rough)
    if count == 0:
        raise RuntimeError("No foreground product detected")
    sizes = np.bincount(labels.ravel())
    sizes[0] = 0
    return ndi.binary_fill_holes(labels == int(np.argmax(sizes)))


def bbox(mask: np.ndarray) -> tuple[int, int, int, int]:
    ys, xs = np.nonzero(mask)
    return int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1


def normalized_mask(mask: np.ndarray, size: int = 512) -> np.ndarray:
    x0, y0, x1, y1 = bbox(mask)
    crop = np.uint8(mask[y0:y1, x0:x1]) * 255
    return np.asarray(Image.fromarray(crop, mode="L").resize((size, size), Image.Resampling.NEAREST)) > 127


def mask_iou(a: np.ndarray, b: np.ndarray) -> float:
    union = np.count_nonzero(a | b)
    return float(np.count_nonzero(a & b) / max(union, 1))


def analyze(path: Path) -> dict:
    rgb = load_rgb(path)
    mask = largest_product_mask(rgb)
    h, w = mask.shape
    x0, y0, x1, y1 = bbox(mask)
    ys, xs = np.nonzero(mask)
    lab = color.rgb2lab(rgb).astype(np.float32)
    lightness = lab[:, :, 0]
    gradient = ndi.gaussian_gradient_magnitude(lightness, sigma=1.2)
    distance = ndi.distance_transform_edt(mask)
    flat = mask & (distance > 24) & (lightness > 42) & (lightness < 88) & (gradient < 0.28)
    residual = lightness - ndi.gaussian_filter(lightness, sigma=18.0)
    return {
        "file": str(path),
        "width": w,
        "height": h,
        "mask": mask,
        "normalizedMask": normalized_mask(mask),
        "bbox": [x0, y0, x1, y1],
        "bboxAspect": float((x1 - x0) / max(y1 - y0, 1)),
        "bboxCoverage": float(((x1 - x0) * (y1 - y0)) / (w * h)),
        "centroidNormalized": [float(np.mean(xs) / w), float(np.mean(ys) / h)],
        "medianLab": [float(x) for x in np.median(lab[mask], axis=0)],
        "flatSurfaceMidbandRms": float(np.sqrt(np.mean(np.square(residual[flat])))) if np.any(flat) else None,
        "flatEvaluationPixels": int(np.count_nonzero(flat)),
        "structuralGradientMean": float(np.mean(gradient[mask])),
    }


def public_result(item: dict) -> dict:
    return {key: value for key, value in item.items() if key not in {"mask", "normalizedMask"}}


def delta_e(a: list[float], b: list[float]) -> float:
    return float(np.linalg.norm(np.asarray(a) - np.asarray(b)))


def main() -> None:
    parser = argparse.ArgumentParser(description="Audit repeatability of H1 product-image candidates")
    parser.add_argument("--master", required=True)
    parser.add_argument("--candidate", action="append", required=True)
    parser.add_argument("--output", required=True)
    args = parser.parse_args()

    master = analyze(Path(args.master).resolve())
    candidates = [analyze(Path(value).resolve()) for value in args.candidate]
    comparisons = []
    for candidate in candidates:
        comparisons.append({
            "candidate": candidate["file"],
            "silhouetteIouToMaster": mask_iou(master["normalizedMask"], candidate["normalizedMask"]),
            "bboxAspectDeltaPercent": abs(candidate["bboxAspect"] / master["bboxAspect"] - 1.0) * 100.0,
            "bboxCoverageDeltaPercentPoints": abs(candidate["bboxCoverage"] - master["bboxCoverage"]) * 100.0,
            "centroidDeltaPercentCanvas": [
                abs(candidate["centroidNormalized"][0] - master["centroidNormalized"][0]) * 100.0,
                abs(candidate["centroidNormalized"][1] - master["centroidNormalized"][1]) * 100.0,
            ],
            "medianLabDeltaEToMaster": delta_e(master["medianLab"], candidate["medianLab"]),
        })

    pairs = []
    for left, right in combinations(candidates, 2):
        pairs.append({
            "left": left["file"],
            "right": right["file"],
            "silhouetteIou": mask_iou(left["normalizedMask"], right["normalizedMask"]),
            "medianLabDeltaE": delta_e(left["medianLab"], right["medianLab"]),
            "surfaceMidbandRmsDelta": abs(left["flatSurfaceMidbandRms"] - right["flatSurfaceMidbandRms"]),
        })

    pair_ious = [item["silhouetteIou"] for item in pairs]
    color_deltas = [item["medianLabDeltaE"] for item in pairs]
    surface_values = np.asarray([item["flatSurfaceMidbandRms"] for item in candidates], dtype=np.float32)
    stability = {
        "minimumPairwiseSilhouetteIou": float(min(pair_ious)) if pair_ious else 1.0,
        "maximumPairwiseMedianLabDeltaE": float(max(color_deltas)) if color_deltas else 0.0,
        "surfaceMidbandRmsMean": float(np.mean(surface_values)),
        "surfaceMidbandRmsCoefficientOfVariationPercent": float(np.std(surface_values) / max(np.mean(surface_values), 1e-6) * 100.0),
    }
    gates = {
        "minimumPairwiseSilhouetteIouAtLeast0_97": stability["minimumPairwiseSilhouetteIou"] >= 0.97,
        "maximumPairwiseColorDeltaEAtMost3": stability["maximumPairwiseMedianLabDeltaE"] <= 3.0,
        "surfaceMetricVariationAtMost10Percent": stability["surfaceMidbandRmsCoefficientOfVariationPercent"] <= 10.0,
    }
    gates["repeatabilityPass"] = all(gates.values())

    report = {
        "purpose": "objective pre-gate only; logos, seams, hood and material still require native-scale visual acceptance",
        "master": public_result(master),
        "candidates": [public_result(item) for item in candidates],
        "candidateToMaster": comparisons,
        "pairwise": pairs,
        "stability": stability,
        "gates": gates,
    }
    output = Path(args.output).resolve()
    output.parent.mkdir(parents=True, exist_ok=True)
    output.write_text(json.dumps(report, ensure_ascii=False, indent=2), encoding="utf-8")
    print(json.dumps({"output": str(output), "stability": stability, "gates": gates}, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()
