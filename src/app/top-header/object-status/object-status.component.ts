import { Component, OnInit, Input, ChangeDetectorRef, SimpleChanges, OnChanges } from '@angular/core';
import { ApiService } from 'src/app/_services/api.service';

@Component({
  selector: 'app-object-status',
  templateUrl: './object-status.component.html',
  styleUrls: ['./object-status.component.scss']
})
export class ObjectStatusComponent implements OnChanges {
  @Input() filterKey: string;
  @Input() id: number;
  data: any;

  filter = {'fields': 'leadStatusWidget', 'noPagination': 'true'};

  constructor(private service: ApiService,
    private cdr: ChangeDetectorRef) { }

  ngOnChanges(changes: SimpleChanges) {
    if (changes.filterKey.currentValue || changes.id.currentValue) {
      this.filter[changes.filterKey.currentValue] = changes.id.currentValue;
      this.getStatus();
    }
    this.cdr.detectChanges();
  }

  getStatus() {
    this.service.getLead('', this.filter).subscribe(
      (result) => {
        if (result.length > 0) {
          this.data = result[0]['leadStatusWidget'];
          this.cdr.detectChanges();
        }
      }
    )
  }
}
