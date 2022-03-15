import { Component, Input, Output, EventEmitter, OnChanges } from '@angular/core';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { Router } from '@angular/router';
import { ApiService } from 'src/app/_services/api.service';
import { BsModalService } from 'ngx-bootstrap/modal';
import { CreativesRepositoryModalComponent } from 'src/app/creatives-repository-module/creatives-repository-modal/creatives-repository-modal.component';
import { UtilsService } from 'src/app/_services/utils.service';
import { Subscription } from 'rxjs';
@Component({
  selector: 'app-creative-repository-pane',
  templateUrl: './creative-repository-pane.component.html',
  styleUrls: ['./creative-repository-pane.component.scss']
})
export class CreativeRepositoryPaneComponent {
  @Input() creativeId;
  @Output() public openEditPane = new EventEmitter<boolean>();
  @Output() public closePane = new EventEmitter<boolean>();

  contextName = '';
  loaded = false;
  name: string = '';
  status: string = '';
  tabs = [{name: "Basic Details", displayName: "Basic Details"}];
  tab = "Basic Details";
  metaData: any;
  fileUrl: string = '';
  showPreview: boolean = false;
  isVideo: boolean = false;
  isImage: boolean = false
  reloadPageSubscription: Subscription;

  constructor(
    private dataShare:DataShareService, 
    private router: Router, 
    private service:ApiService,
    private modalService: BsModalService,
    private util: UtilsService
  ) {
    this.reloadPageSubscription = this.dataShare.getReloadCreativePage().subscribe(result => {
      this.getData();
    })
  }

  ngOnChanges(changes) {
    if (changes && changes.creativeId && changes.creativeId.currentValue !== undefined) {
      this.creativeId = changes.creativeId.currentValue;
      this.getData();
    }
  }

  getData() {
    this.service.getCreative(this.creativeId, {}).subscribe(res => {
      if (res) {
        this.name = res.name;
        this.isVideo = res.type?.key == "video"? true: false;
        this.isImage = res.type?.key == "image"? true: false;
        if(res.file?.file) {
          this.fileUrl = res.file?.file
          this.showPreview = true;
        }
        this.setMetaData(res);
        this.loaded = true;
      }
    });
   
  }

  setMetaData(data) {
    let returnData = [
      { name: 'Type', formatting: '', value: data?.type?.name },
      { name: 'Size', formatting: '', value: data?.size },
      { name: 'Advertiser', formatting: '', value: data?.advertiser?.name },
      { name: 'Brand', formatting: '', value: data?.brand?.name },
      { name: 'Created On', formatting: 'formatDate', value: data?.created_date },
      { name: 'Created By', formatting: '', value: data?.created_by?.name },
    ];

    this.metaData = returnData;
  }

  assignTab(tab: any) {
    this.tab = tab.name;
  }

  openEditPaneTrigger() {
    this.modalService.show(CreativesRepositoryModalComponent, {
      id: 12, class: 'modal-dialog-centered modal-md creatives-repository-modal-width',
      ignoreBackdropClick: true, keyboard: false, initialState: { showHeader: true, creativeType: "", creativeId: this.creativeId}
  });
  }

  navigateToDetailPage() {
    this.router.navigate(['/creatives/creativesRepositoryDetail', this.creativeId]);
    this.closeNav();
  }

  openDeleteModal() {
    this.dataShare.showDialogBox({
      icon: "icon2-warning",
      title: "Delete " + this.name,
      irreversible: true,
      message: 'Are you sure you want to delete ' + this.name + '?',
      actions: [
        {
          text: "Cancel",
          class: "btn btn-light btn-lg sbh-14 d-color mr-2",
          onClick: () => {}
        }, {
          text: "Delete",
          closeable: false,
          class: "btn btn-danger sbh-14 btn-lg",
          onClick: () => {
            this.deleteCreative();
          }
        }
      ]
    });
  }

  deleteCreative() {
    this.service.deleteCreative(this.creativeId).subscribe(result => {
        this.dataShare.closeDialogBox();
        this.closeNav();
        this.dataShare.toggleReloadDatatable(true);
        this.util.setToast('Creative deleted successfully.', 'success');
        }, error => {
          this.dataShare.closeDialogBox();
          this.closeNav();
          if (error) {
            this.util.setToast('Creative could not be deleted.', 'error');
          }
        });
  }

  closeNav() {
    this.closePane.emit(false);
  }

  ngOnDestroy() {
    this.reloadPageSubscription.unsubscribe();
  }
}
