import { Component, Input, OnChanges, SimpleChanges } from '@angular/core';

@Component({
  selector: 'app-property',
  templateUrl: './property.component.html',
  styleUrls: ['./property.component.scss'],
  host: {
    class: 'rounded w-100'
  }
})
export class PropertyComponent implements OnChanges {
  @Input() data;
  widgetData: any;
  excludeKeys = ['name'];
  

  ngOnChanges(changes: SimpleChanges): void {
    if (changes.data.currentValue) {
      console.log(this.data)
      this.createWidgetData(changes.data.currentValue)
    }
  }

  createWidgetData(data) {
    let values = [];
    Object.keys(data).filter(el => {
      if (!this.excludeKeys.includes(el)) {
        const t = {
          'name': el,
          'value': data[el]
        }
        values.push(t)
      }
    });
    this.widgetData = values;
  }

  


}
