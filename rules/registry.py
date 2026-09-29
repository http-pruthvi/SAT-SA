"""
Master Supervisory Rule Registry for Sentinel-X
Aggregates versioned rules across detection, investigation, escalation, monitoring, and negative space.
"""

from typing import Dict, Any, List
from rules.detection.rules import SUPERVISORY_RULES as DETECTION_RULES
from rules.investigation.rules import INVESTIGATION_RULES
from rules.escalation.rules import ESCALATION_RULES
from rules.monitoring.rules import MONITORING_RULES
from rules.negative_space.rules import NEGATIVE_SPACE_RULES

class MasterRuleRegistry:
    def __init__(self):
        self._rules: Dict[str, Dict[str, Any]] = {}
        self._load_all_rules()

    def _load_all_rules(self):
        self._rules.update(DETECTION_RULES)
        self._rules.update(INVESTIGATION_RULES)
        self._rules.update(ESCALATION_RULES)
        self._rules.update(MONITORING_RULES)
        self._rules.update(NEGATIVE_SPACE_RULES)

    def get_rule(self, rule_id: str) -> Dict[str, Any]:
        return self._rules.get(rule_id, {})

    def get_all_rules(self) -> List[Dict[str, Any]]:
        return list(self._rules.values())

    def get_rules_by_category(self, category: str) -> List[Dict[str, Any]]:
        return [r for r in self._rules.values() if r.get("category", "").lower() == category.lower()]
