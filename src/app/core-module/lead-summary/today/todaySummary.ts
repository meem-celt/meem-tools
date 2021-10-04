export class TodaySummary {
    new_leads: any;
    new_goals: any;
    new_campaigns: any;
    campaigns_ended: any;
    new_lineItems: any;
    constructor() {
        this.new_leads = { value: 0, tab: 'new_leads_today', url: 'lead', objectState: false, objectStateKey: '' };
        this.new_goals = { value: 0, tab: 'new_goals_today', url: 'goal', objectState: false, objectStateKey: '' };
        this.new_campaigns = { value: 0, tab: 'new_campaigns_today', url: 'campaign', objectState: false, objectStateKey: '' };
        this.campaigns_ended = { value: 0, tab: 'campaigns_ended_today', url: 'campaign', objectState: true, objectStateKey: 'ending_today' };
        this.new_lineItems = { value: 0, tab: 'new_lineItems_today', url: 'lineItem', objectState: false, objectStateKey: '' };
    }
}
