let DashboardChartConfig = {
    resultData: {
        'bookedRevenue__sum': '',
        'target__sum': '',
        'projection__sum': ''    
    },
    barData:  {
        'target': 0,
        'booked': 0,
        'projection': 0,
        'pipeline': 0
    },
    params: {
        'report_parameters': {
          'time_dimension': 'monthly',
          'date_range': {
            'start_date': '2020-07-01',
            'end_date': '2020-07-28'
          },
          'metrics': ['target','bookedRevenue', 'pipeline'],
        }
    },
    mainData: 'pipeline',
    mappings: [
        {
            name: 'bookedRevenue__sum',
            label: 'booked'
        },
        {
            name: 'projection__sum',
            label: 'projection'
        },
        {
            name: 'pipeline__sum',
            label: 'pipeline'
        },
        {
            name: 'target__sum',
            label: 'target'
        }
    ]
}

export { DashboardChartConfig };