import { ChangeDetectorRef, Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { Utility } from 'src/app/_helper/utils';
import { FilterPipe } from 'src/app/_pipes/filter/filter.pipe';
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
  permissionDataTable: string;
  formName: string;
  activeTab: number = 0;
  submit = 0;
  resetVal = 0;
  loaded: boolean = false;
  directPermissionData = [];
  inheritedPermissionData = [];
  drillDownOptions = [];
  dropDownOptions = [];
  originalDirectData = [];
  originalInheritedData = [];
  historyLog = [];
  accordianLoaded = {};
  isAccordianStateOpen = {};
  selectedUserDrilldown: any;
  selectedGroupDrilldown: any;
  permission: string;
  directData: boolean = false;
  inheritedData: boolean = false;
  formLoad: boolean = false;
  tabs = ['Permissions','Permission history'];
  constructor(private cdr: ChangeDetectorRef,
    private service: ApiService,
    private utilService: UtilsService,
    private textFilter: FilterPipe,
    private dataShare: DataShareService) { }

  ngOnInit() {
    if (this.data) {
      this.formName = this.data.formName;
      this.expandSidePane = this.data.expandSidePane;
      this.pageDetails = this.data;
      if(this.data?.data){
        this.data['name'] = this.data.data?.name;
        this.data['id'] = this.data.data?.id;
        this.data['type'] = this.data.data?.content_type_name;
        if (this.data?.permission) {
          this.permission = this.data.permission;
          this.permissionDataTable = this.permission == 'view' || this.permission == 'edit' ? 'permission_view_only' : 'permission_datatable';
        }
      }
      setTimeout(() => {
        this.loaded = true;
      }, 500);
      this.getDropDownOptions();
      this.getPermissions();
      this.getData();
    }
  }
  
  changeDrilldown(event, type) {
    type=='users' ? this.selectedUserDrilldown = event : this.selectedGroupDrilldown = event;
  }

  getDropDownOptions() {
    let fields = "id,name,display_name,value,label,orderingNumber";
    this.service.getDropdownOptions(fields, 'uiElement__name=permissions').subscribe((result) => {
      if (result.length > 0) {
        let options = [];
        this.dropDownOptions = result;
        result.map(ele => {ele.name !== 'Remove' ? options.push(ele) : ''})
        this.drillDownOptions = options;
        this.selectedUserDrilldown = this.selectedGroupDrilldown = this.drillDownOptions[0];
      }
    });
  }
  
  submitVal() {
    this.submit += 1;
    this.cdr.detectChanges();
  }
  
  getPermissions() {
    let url = this.utilService.getUrlBasedOnContentType(this.data.type) + this.data.id + '/get_all_permissions/';
    this.service.getBaseURL(url).subscribe(result => {
      let self, inherited;
      if (result.hasOwnProperty('Self')) {
        self = Object.assign({}, result.Self);
        if (typeof self == 'object' && Object.keys(self).length > 0) {
        this.directPermissionData = this.assignPermission(self);
        this.originalDirectData = this.directPermissionData;
        this.directData = true;
        }
      } 
      if (result.hasOwnProperty('Inherited')) {
        inherited = Object.assign({}, result.Inherited[0]);
        let inheritedFrom = { entity: inherited.entity, inherited_id: inherited.id, inherited_name: inherited.name };
        delete inherited.entity;
        delete inherited.id;
        delete inherited.name;
        if (typeof inherited == 'object' && Object.keys(inherited).length > 0) {
        this.inheritedPermissionData = this.assignPermission(inherited,inheritedFrom);
        this.originalInheritedData = this.inheritedPermissionData;
        this.inheritedData = true;
        }
      }
    })
  }

  assignPermission(permission: any, inheritedFrom?: any) {
    let data = [];
    Object.keys(permission).forEach(permissionType => {
      Object.keys(permission[permissionType]).forEach(key => {
        if (permission[permissionType][key].length > 0) {
          permission[permissionType][key].map(ele => {
            let id = ele.hasOwnProperty('group_id') ? ele.group_id : ele.id;
            delete ele.id;
            data.push({ ...ele, ...inheritedFrom, id: id, type: permissionType[0].toUpperCase() + permissionType.substring(1), permission: key, background_color: this.dataShare.getRandomColor(), dropDownOptions: this.dropDownOptions });
          })
        }
      })
    });
    data.sort((a, b) => a.name.localeCompare(b.name));
    return data;
  }

  onSubmit(event) {
    if (Object.keys(event).length>0) {
      let permission_data = {
        users: [{ ids: [], perm: 'view' }, { ids: [], perm: 'edit' }, { ids: [], perm: 'admin' }],
        groups: [{ ids: [], perm: 'view' }, { ids: [], perm: 'edit' }, { ids: [], perm: 'admin' }]
      }
      Object.keys(event).forEach(key => {
        if (event[key].length > 0) {
          let selectedDrillDown = key == 'users' ? this.selectedUserDrilldown.value : this.selectedGroupDrilldown.value;
          let index = permission_data[key].findIndex(ele => ele.perm == selectedDrillDown);
          if (index > -1) {
            permission_data[key][index].ids = [...event[key]];
          }
        }
      })
      this.assignPermissions(permission_data, "assign");
      this.resetVal += 1;
      this.selectedUserDrilldown = this.selectedGroupDrilldown = this.drillDownOptions[0];
    }
  }

  dropDownActionEmitter(event) {
    let changed_data = event.rowData.map(ele => { ele.permission = event.selectedOption; return ele; });
    let current_data = this.directPermissionData; 
    // = this.permissionData
    let permission_data = {
      users: [{ ids: [], perm: 'view' }, { ids: [], perm: 'edit' }, { ids: [], perm: 'admin' }],
      groups: [{ ids: [], perm: 'view' }, { ids: [], perm: 'edit' }, { ids: [], perm: 'admin' }]
    }
    current_data = current_data.filter((elem) => !changed_data.find(({ id }) => elem.id === id));
    // current_data = current_data.filter(val => !changed_data.includes(val));
    current_data = [...current_data, ...changed_data];
    current_data.map(ele => {
      let index = permission_data[ele.type.toLowerCase()].findIndex(permission_type => permission_type.perm == ele.permission);
      index > -1 ? permission_data[ele.type.toLowerCase()][index].ids.push(ele?.id ? ele.id : ele.group_id) : '';
    });
    this.assignPermissions(permission_data, "revoke_and_assign");
  }

  assignPermissions(permission_data, permission_condition) {
    let postData = {
      "permission_condition": permission_condition,
      "permission_data": permission_data,
      "include_ancestors": false
    }
    let url = this.utilService.getUrlBasedOnContentType(this.data.type) + this.data.id + '/add_or_remove_permissions/';
    this.service.postBaseURL(url, postData).subscribe(result => {
      if (result) {
        this.utilService.setToast("Permissions Updated successfully", 'success');
        this.getData();
        this.getPermissions();
      }
    });
  }

  search(event,type){
    if (type == 'inherited') {
      if (event == " " || !event) {
        this.inheritedPermissionData = this.originalInheritedData;
      } else {
        let filterSearchData = this.textFilter.transform(this.inheritedPermissionData, event);
        this.inheritedPermissionData = filterSearchData[0] !== -1 ? filterSearchData : [];
      }
    } else {
      if (event == " " || !event) {
        this.directPermissionData = this.originalDirectData;
      } else {
        let filterSearchData = this.textFilter.transform(this.directPermissionData, event);
        this.directPermissionData = filterSearchData[0] !== -1 ? filterSearchData : [];
      }
    }
  }

  getData() {
    let url = this.utilService.getUrlBasedOnContentType(this.data.type) + this.data.id + '/custom_history/?history_type=permission';
    this.service.getBaseURL(url).subscribe(result => {
      this.loaded = true;
      this.historyLog = result['changelog'];
    }, (error => {
    }))
  }

  toggleChevron(isOpen: boolean, i: number) {
    this.isAccordianStateOpen[i] = isOpen;
    if (isOpen) {
      this.accordianLoaded[i] = true;
      setTimeout(() => {
        this.accordianLoaded[i] = false;
      }, 500);
    }
  }

  getConcatenatedValues(arr: any[]) {
    return arr.map((ele)=> {return ele.name}).join(',');
  }

  reset() {
    this.resetVal +=1;
  } 

  formLoaded(event) {
    this.formLoad = event;
  }
  
  setTab(event) {
    this.activeTab = event;
  }

  closeNav() {
    this.closePane.emit(false);
  }
}
