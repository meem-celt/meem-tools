import { Component, OnInit, Input } from '@angular/core';
import { ApiService } from 'src/app/_services/api.service';
import { format } from 'date-fns';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-ticket-pane',
  templateUrl: './ticket-pane.component.html',
  styleUrls: ['./ticket-pane.component.scss']
})
export class TicketPaneComponent implements OnInit {

  @Input() ticketName;
  @Input() ticketId;
  
  data_dict = [];
  count = 0;
  metaCountDisplay = 6;

  ticketFormLoaded = false;
  subTab = 0;
  fields = 'ticket_creation_date,expected_due_date,type,reporter,assignedTo,team,status';

  constructor(private service: ApiService, private dataShare:DataShareService, private router: Router) { }

  ngOnInit(): void {
    this.getData();
  }

  getData() {
    this.service.getTicketMetadata(this.ticketId, this.fields).subscribe(result => {
      this.ticketFormLoaded = true;
      this.data_dict = this.getDataDictsForMeta(result);
      this.count = Object.keys(this.data_dict).length;
      this.metaCountDisplay = Object.keys(this.data_dict).length < 6 ? Object.keys(this.data_dict).length : 6;
    },
    error => {this.data_dict = [];
    });
  }

  getTitleCase(string) {
    return string
               .replace(/([a-z])([A-Z])/g, function (allMatches, firstMatch, secondMatch) {
                     return firstMatch + " " + secondMatch;
               })
               .toLowerCase()
               .replace(/([ -_]|^)(.)/g, function (allMatches, firstMatch, secondMatch) {
                     return (firstMatch ? " " : "") + secondMatch.toUpperCase();
               });
  }

  getDataDictsForMeta(data) {
    let dict = [];
    Object.keys(data).forEach(key => {
      let obj = {};
      if (data[key] && typeof data[key] === 'object') {
        obj = { name: this.getTitleCase(key), value: data[key]['name']};
      } else {
        obj = { name: this.getTitleCase(key), value: format(new Date(data[key]), "dd MMM").concat(" '", format(new Date(data[key]), "yy"))};
      }
      dict.push(obj);
    })
    return dict;
  }

  closeNav() {
    this.dataShare.toggleTicketsPane({ 'isOpened': false, 'activeURL': this.router.url, id: null });
  }
}
