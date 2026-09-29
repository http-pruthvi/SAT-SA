export interface DataQualityReport {
  completeness_score: number;
  schema_validity_score: number;
  duplicate_rate: number;
  timestamp_integrity: number;
  unmapped_assets_rate: number;
  overall_quality_score: number;
  total_alerts: number;
  total_cases: number;
  total_assets: number;
  submission_period: string;
  notes: string[];
}

export interface SupervisoryAttentionIndicator {
  detection_score: number;
  investigation_score: number;
  escalation_score: number;
  incident_response_score: number;
  security_operations_score: number;
  governance_score: number;
  total_score: number;
  evidence_confidence: number;
  dimension_drilldowns: Record<string, { score: number; max: number; reasons: string[] }>;
}

export interface EvidenceChainItem {
  source_record_id: string;
  source_type: string;
  derived_feature: string;
  detected_signal: string;
  analytical_reason: string;
  timestamp: string;
  record_summary: Record<string, any>;
}

export interface SupervisoryFinding {
  finding_id: string;
  category: string;
  subcategory: string;
  entity_id: string;
  entity_name: string;
  period: string;
  signal_title: string;
  observed_evidence: string;
  supporting_cases: string[];
  supporting_alerts: string[];
  supporting_assets: string[];
  investigation_duration_median?: string;
  peer_benchmark_median?: string;
  narrative_similarity_ratio?: string;
  confidence: number;
  severity: "Critical" | "High" | "Medium" | "Low";
  priority_score: number;
  recommended_examiner_action: string;
  status: "Accepted" | "Dismissed" | "Requires Clarification" | "Escalate for Inspection" | "Pending Review";
  examiner_decision?: string;
  examiner_disposition_notes?: string;
  examiner_override_reason?: string;
  reviewed_by?: string;
  reviewed_at?: string;
  evidence_chain: EvidenceChainItem[];
  analytical_breakdown: Record<string, any>;
}

export interface ReviewQueueItem {
  queue_id: string;
  priority_rank: number;
  priority_score: number;
  finding_id: string;
  entity_id: string;
  entity_name: string;
  finding_type: string;
  severity: "Critical" | "High" | "Medium" | "Low";
  evidence_strength: string;
  evidence_confidence: number;
  recommended_sample_size: number;
  recommended_sample_case_ids: string[];
  status: "Accepted" | "Dismissed" | "Requires Clarification" | "Escalate for Inspection" | "Pending Review";
}

export interface PeerBenchmarkComparison {
  entity_value: number;
  cohort_median: number;
  cohort_p25: number;
  cohort_p75: number;
  unit: string;
  normalized_deviation: number;
  divergence_score: number;
  is_anomalous: boolean;
  status: string;
}

export interface PeerBenchmarkResult {
  cohort_name: string;
  sector: string;
  peer_count: number;
  peer_alignment_score: number;
  comparisons: Record<string, PeerBenchmarkComparison>;
}

export interface PortfolioEntitySummary {
  cse_id: string;
  name: string;
  sector: string;
  peer_cohort: string;
  submission_period: string;
  simulated_scale: {
    total_alerts: number;
    total_cases: number;
    total_assets: number;
  };
  attention_score: number;
  evidence_confidence: number;
  data_quality_score: number;
  data_completeness: number;
  execution_gap_findings: number;
  negative_space_findings: number;
  total_findings: number;
  pending_reviews: number;
  requires_immediate_attention: boolean;
}

export interface AuditLogItem {
  log_id: string;
  timestamp: string;
  examiner_user: string;
  action: string;
  dataset_version: string;
  finding_id?: string;
  rule_or_model_version: string;
  previous_state?: string;
  new_state?: string;
  examiner_decision?: string;
  override_reason?: string;
  checksum_sha256: string;
}
