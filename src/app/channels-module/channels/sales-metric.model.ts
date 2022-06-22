export class report_parameters {
    public time_dimension: string = 'monthly';
    public metrics:Array<string> = ["booked_revenue","delivered_revenue","target"];
    public dimension_filters = [{'filters':[new filters()]}];
    public date_range = new dateRange();
}

export class filters {
    public field : string;
    public value : string;
    public operator_string: string = "=";
    public include: boolean = true;
}

export class dateRange {
    public start_date: string;
    public end_date: string;
}
export class channels_revnue_parameters {
    public dimensions: Array<1> ;
    public dimension_filters = [{'filters':[new filters()]}];
    public metrics:Array<string> = ["delivered_revenue"];
    public date_range = new dateRange();
}