import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { Utility } from 'src/app/_helper/utils';
import { ApiService } from 'src/app/_services/api.service';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { UtilsService } from 'src/app/_services/utils.service';

@Component({
  selector: 'app-permissions',
  templateUrl: './permissions.component.html',
  styleUrls: ['./permissions.component.scss']
})
export class PermissionsComponent implements OnInit {
  @Input() data: any;
  expandSidePane: boolean = false;
  @Output() public closePane = new EventEmitter<boolean>();
  pageDetails: any;
  pageName: string='permissions';
  formName: string;
  activeTab: string;
  submit = 0;
  resetVal = 0;
  loaded: boolean = false;
  permissionData = [];
  drilldownOptions = [
    { label: 'View', value: 'direct', subText:'Can only view'},
    { label: 'Edit', value: 'edit', subText:'Create, update and delete' },
    { label: 'Admin', value: 'admin', subText:'Can assign/edit permissions to objects' }
  ]

  selectedDrilldown;
  constructor(private dataShare: DataShareService,
    private service: ApiService,
    private utilService: UtilsService) { }

  ngOnInit() {
    if (this.data) {
      this.selectedDrilldown = this.drilldownOptions[0];
      this.formName = this.data.formName;
      this.expandSidePane = this.data.expandSidePane;
      this.pageDetails = this.data;
      setTimeout(() => {
        this.loaded = true;
      }, 500);
      this.getPermissions();
    }
  }

  onSubmit(event) {
    
  }

  changeDrilldown(event) {

  }

  getPermissions() {
    let url = this.utilService.getUrlBasedOnContentType(this.data.type)+this.data.id + '/get_all_permissions/';
    this.service.getBaseURL(url).subscribe(result=>{  
      Object.keys(result.Self).forEach(user => {
        Object.keys(result.Self[user]).forEach(key => {
          if (result.Self[user][key].length > 0) {
            result.Self[user][key].map(ele => {
              this.permissionData.push({ ...ele, type: user[0].toUpperCase() + user.substring(1), permission: key,background_color : Utility.convertStrToHexColorCode(ele.name) });
            })
          }
        })
      })
    })
  }

  reset() {
    this.resetVal +=1;
  } 

  setTab(event) {
    this.activeTab = event.name;
  }

  closeNav() {
    this.closePane.emit(false);
  }
}
