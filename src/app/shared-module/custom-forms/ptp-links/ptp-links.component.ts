import { AfterViewInit, ChangeDetectorRef, Component} from '@angular/core';
import { ApiService } from 'src/app/_services/api.service';

@Component({
  selector: 'ptp-links',
  templateUrl: './ptp-links.component.html',
  styleUrls: ['./ptp-links.component.scss']
})
export class PtpLinksComponent implements AfterViewInit {

  rows = [
    { firstName: 'Austin', gender: 'Male', company: 'Swimlane' },
    { firstName: 'Dany', gender: 'Male', company: 'KFC' },
    { firstName: 'Molly', gender: 'Female', company: 'Burger King' }
  ];
  columns = [{ name: 'Name' }, { name: 'Gender' }, { name: 'Company' }];

  constructor(private service: ApiService, private cdr: ChangeDetectorRef) { }

  ngAfterViewInit(): void {
    
  }
}