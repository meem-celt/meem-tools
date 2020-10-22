class CampaignSummary {
    at_risk: string;
    ending_today: string;
    live: string;    
}

class LeadSummary {
    approved: string;
    pending_approval: string;
    live: string;
}

class CustomSummary {
    advertisers?: string;
    campaigns?: string;
    leads?: string;
}

class GoalSummary {
    live: string;
    at_risk: string;
    ending_today: string;
}

export class Info {
    campaign_summary: CampaignSummary;
    lead_summary: LeadSummary;
    goal_summary: GoalSummary;
}