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
  objectState: any;
  isActive: boolean;
  status: any;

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
          if (result['data'] && result['data']['lead'] && result['data']['lead']['object_state'] ) {
            this.objectState = result['data']['lead']['object_state'];
            this.objectState.forEach(element => {
              if (element.key == "live") {
                this.isActive = true;
                this.status = element.name;
              }
            });
          }
          this.data = result[0]['leadStatusWidget'];
          this.cdr.detectChanges();
        }
      }
    )
  }
}
