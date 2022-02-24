import { Component, Input, Output, EventEmitter, OnChanges } from '@angular/core';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { Router } from '@angular/router';
import { ApiService } from 'src/app/_services/api.service';
@Component({
  selector: 'app-creative-repository-pane',
  templateUrl: './creative-repository-pane.component.html',
  styleUrls: ['./creative-repository-pane.component.scss']
})
export class CreativeRepositoryPaneComponent {
  @Input() creativeId;
  @Output() public openEditPane = new EventEmitter<boolean>();

  contextName = '';
  loaded = false;
  name: string = '';
  status: string = '';
  tabs = [{name: "Basic Details", displayName: "Basic Details"}];
  tab = "Basic Details";

  constructor(
    private dataShare:DataShareService, 
    private router: Router, 
    private service:ApiService
  ) {
  }

  ngOnChanges(changes) {
    if (changes && changes.creativeId && changes.creativeId.currentValue !== undefined) {
      this.creativeId = changes.creativeId.currentValue;
      this.getData();
    }
  }

  getData() {
    this.service.getCreative(this.creativeId, { fields:'id,name' }).subscribe(res => {
      if (res) {
        this.name = res.name;
        this.loaded = true;
      }
    });
  }

  assignTab(tab: any) {
    this.tab = tab.name;
  }

  openEditPaneTrigger() {
    this.openEditPane.emit(true);
  }

  navigateToDetailPage() {
    this.router.navigate(['/creatives/creativesRepositoryDetail', this.creativeId]);
    this.closeNav();
  }

  closeNav() {
    this.dataShare.toggleTicketsPane({ 'isOpened': false, 'activeURL': this.router.url, id: null });
  }
}
