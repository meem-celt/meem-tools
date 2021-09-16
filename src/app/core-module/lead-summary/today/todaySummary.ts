export class TodaySummary {
    new_leads: any;
    new_goals: any;
    new_campaigns: any;
    campaigns_ended: any;
    new_lineItems: any;
    constructor() {
        this.new_leads = { value: '', tab: 'new_leads_today', url: 'lead', objecState: false, objectStateKey: '' };
        this.new_goals = { value: '', tab: 'new_goals_today', url: 'goal', objecState: false, objectStateKey: '' };
        this.new_campaigns = { value: '', tab: 'new_campaigns_today', url: 'campaign', objecState: false, objectStateKey: '' };
        this.campaigns_ended = { value: '', tab: 'campaigns_ended_today', url: 'campaign', objecState: true, objectStateKey: 'ending_today' };
        this.new_lineItems = { value: '', tab: 'new_lineItems_today', url: 'lineItem', objecState: false, objectStateKey: '' };
    }
}
