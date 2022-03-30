import { Component, Input, Output, EventEmitter, OnChanges, SimpleChanges } from '@angular/core';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { Router } from '@angular/router';
import { ApiService } from 'src/app/_services/api.service';
import { UtilsService } from 'src/app/_services/utils.service';
import { Subscription } from 'rxjs';
@Component({
  selector: 'app-creative-repository-pane',
  templateUrl: './creative-repository-pane.component.html',
  styleUrls: ['./creative-repository-pane.component.scss']
})
export class CreativeRepositoryPaneComponent implements OnChanges {
  @Output() openEditPane = new EventEmitter<any>();
  @Output() closePane = new EventEmitter<boolean>();
  @Input() creativeId: string;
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
  creative: any;

  constructor(
    private dataShare:DataShareService, 
    private router: Router, 
    private service:ApiService,
    private util: UtilsService
  ) { }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes && changes.creativeId && changes.creativeId.currentValue !== undefined) {
      this.creativeId = changes.creativeId.currentValue;
      this.getData();
    }
  }

  getData() {
    this.service.getCreative(this.creativeId, {}).subscribe(res => {
      if (res) {
        this.creative = res;
        this.name = res.name;
        this.isVideo = res.type?.key == "video"? true: false;
        this.isImage = res.type?.key == "image"? true: false;
        if(res.file?.file) {
          this.fileUrl = res.file?.file
          this.showPreview = true;
        }
        this.loaded = true;
      }
    });
   
  }

  assignTab(tab: any) {
    this.tab = tab.name;
  }

  openEditPaneTrigger() {
    this.openEditPane.emit();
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
