class CampaignSummary {
    at_risk: leadDetails;
    ending_today: leadDetails;
    live: leadDetails;
    constructor(value,key){
        this.at_risk = new leadDetails(value,key);
        this.ending_today = new leadDetails(value,key);
        this.live = new leadDetails(value,key);
    }
}

class LeadSummary {
    approved: leadDetails;
    pending_approval: leadDetails;
    live: leadDetails;
    constructor(value,key){
        this.approved = new leadDetails(value,key);
        this.pending_approval = new leadDetails(value,key);
        this.live = new leadDetails(value,key);
    }
}

class CustomSummary {
    advertisers?: string;
    campaigns?: string;
    leads?: string;
}

class GoalSummary {
    live: leadDetails;
    at_risk: leadDetails;
    ending_today: leadDetails;
    constructor(value,key){
        this.at_risk = new leadDetails(value,key);
        this.ending_today = new leadDetails(value,key);
        this.live = new leadDetails(value,key);
    }
}

export class Info {
    campaign_summary: CampaignSummary;
    lead_summary: LeadSummary;
    goal_summary: GoalSummary;
    constructor(value:string ,key:string){
        this.campaign_summary = new CampaignSummary(value,key);
        this.lead_summary = new LeadSummary(value,key);
        this.goal_summary = new GoalSummary(value,key);
    }
}

class leadDetails {
    value: string;
    objectStateKey: string;
    constructor(value:string ,key:string){
        this.value = value;
        this.objectStateKey = key;
    }
}