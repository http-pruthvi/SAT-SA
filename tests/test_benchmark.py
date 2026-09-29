"""
Unit Tests for Benchmark Evaluator across 8 Ground-Truth Scenarios
"""

import pytest
from analytics.benchmark.evaluator import BenchmarkEvaluator

def test_benchmark_evaluator_all_8_scenarios():
    evaluator = BenchmarkEvaluator()
    report = evaluator.run_benchmark()

    assert report.total_scenarios_evaluated == 8, "Expected 8 benchmark scenarios"
    assert report.true_positives == 7, "Expected 7 True Positives (Scenarios 1 through 7)"
    assert report.true_negatives == 1, "Expected 1 True Negative (Scenario 8 normal control)"
    assert report.false_positives == 0, "Expected 0 False Positives"
    assert report.false_negatives == 0, "Expected 0 False Negatives"

    assert report.precision == 1.0, f"Expected Precision 1.0, got {report.precision}"
    assert report.recall == 1.0, f"Expected Recall 1.0, got {report.recall}"
    assert report.f1_score == 1.0, f"Expected F1 1.0, got {report.f1_score}"
    assert report.false_positive_rate == 0.0, f"Expected FPR 0.0, got {report.false_positive_rate}"
    assert report.average_evidence_completeness_pct >= 90.0, "Expected high average evidence completeness"
    assert report.top_n_review_precision_pct == 100.0, "Top-N Review Precision should be 100%"

    assert report.processing_time_ms > 0, "Processing time must be positive"
    assert report.records_per_second > 100, "Throughput should be high"
    assert report.peak_memory_mb > 0, "Memory measurement must be positive"

def test_benchmark_scenario_outcomes():
    evaluator = BenchmarkEvaluator()
    report = evaluator.run_benchmark()
    
    scenario_map = {s.scenario_id: s for s in report.scenarios}
    assert scenario_map["SCENARIO-01"].outcome == "TP"
    assert scenario_map["SCENARIO-02"].outcome == "TP"
    assert scenario_map["SCENARIO-03"].outcome == "TP"
    assert scenario_map["SCENARIO-04"].outcome == "TP"
    assert scenario_map["SCENARIO-05"].outcome == "TP"
    assert scenario_map["SCENARIO-06"].outcome == "TP"
    assert scenario_map["SCENARIO-07"].outcome == "TP"
    assert scenario_map["SCENARIO-08"].outcome == "TN"
