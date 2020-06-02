import { Component, Input, ChangeDetectorRef, OnChanges, SimpleChanges } from '@angular/core';

@Component({
  selector: 'app-channels-card',
  templateUrl: './channels-card.component.html',
  styleUrls: ['./channels-card.component.scss']
})
export class ChannelsCardComponent implements OnChanges {
  @Input() data;
  @Input() name;
  @Input() link;
  currentDate = new Date();

  constructor(private cdr: ChangeDetectorRef) { }

  ngOnChanges(changes: SimpleChanges) {
    if (changes.data && changes.data.currentValue) {
      this.data = changes.data.currentValue;
      if (this.data) {
        this.data.result.forEach(element => {
          element['background_color'] = this.getRandomColor();
        });
        this.cdr.detectChanges();
      }
    }
  }

  getRandomColor() {
    let colors = ['#FF5252', '#FF9800', '#FCD740',
                  '#19D27E', '#37DEFC', '#7B40FF',
                  '#FC4DC5'];
    return colors[Math.floor(Math.random() * colors.length)];
  }
}
