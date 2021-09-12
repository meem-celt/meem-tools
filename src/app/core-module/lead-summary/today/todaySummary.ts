export class TodaySummary {
    new_leads: any;
    new_goals: any;
    new_campaigns: any;
    campaigns_ended: any;
    new_lineItems: any;
    constructor() {
        this.new_leads = { value: '', objectStateKey: 'new_leads_today' };
        this.new_goals = { value: '', objectStateKey: 'new_goals_today' };
        this.new_campaigns = { value: '', objectStateKey: 'new_campaigns_today' };
        this.campaigns_ended = { value: '', objectStateKey: 'campaigns_ended_today' };
        this.new_lineItems = { value: '', objectStateKey: 'new_lineItems_today' };
    }
}
