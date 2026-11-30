import type { IssueSummaryBySeverity } from '../../../components/certificates/issueSummary';

export interface VaultCatalogItem {
  catalogId: number;
  secretEngine: string;
  path: string;
  secretVersion: number;
  property: string;
  type: string;
  secretSummary: {
    type: string;
    keyCountsByType: Record<string, number>;
    issueSummaryBySeverity: IssueSummaryBySeverity;
  };
}

export interface VaultAggregateSummary {
  keyCountByType: Record<string, number>;
  issueSummaryBySeverity: IssueSummaryBySeverity;
  itemCount: number;
  secretEngines: string[];
}

export interface VaultTreeNode {
  name: string;
  fullPath: string;
  children: Record<string, VaultTreeNode>;
  items: VaultCatalogItem[];
  aggregate: VaultAggregateSummary;
}
