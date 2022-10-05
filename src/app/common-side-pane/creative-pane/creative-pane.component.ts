import { Component, Input, Output, EventEmitter, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { ApiService } from 'src/app/_services/api.service';
import { UtilsService } from 'src/app/_services/utils.service';

@Component({
  selector: 'app-creative-pane',
  templateUrl: './creative-pane.component.html',
  styleUrls: ['./creative-pane.component.scss']
})
export class CreativePaneComponent implements OnInit {
  @Output() openEditPane = new EventEmitter<any>();
  @Output() closePane = new EventEmitter<boolean>();
  @Input() data: any;
  id: number;
  loaded = false;
  name: string;
  fileUrl: string;
  showPreview = false;
  isVideo = false;
  isImage = false;
  creative: any;
  permission: string;
  
  constructor(
    private dataShare: DataShareService, 
    private router: Router, 
    private service:ApiService,
    private util: UtilsService
  ) { }

  ngOnInit(): void {
    this.id = this.data.id;
  }
  
  getBaseData(result: any) {
    this.creative = result;
    this.name = this.creative.name;
    this.isVideo = this.creative.type?.key === 'video';
    this.isImage = this.creative.type?.key === 'image';
    if (this.creative.file?.file) {
      this.fileUrl = this.creative.file?.file
      this.showPreview = true;
    }
    this.permission = this.creative.current_user_permission;
    this.loaded = true;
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
    if (this.permission !== 'edit' && this.permission !== 'admin') {
      this.util.setToast('You do not have permission to delete this creative.', 'error');
      return;
    }
    this.service.deleteCreative(this.id).subscribe({ next: result => {
      this.dataShare.closeDialogBox();
      this.closeNav();
      this.dataShare.setPageReload(true);
      this.util.setToast('Creative deleted successfully.', 'success');
    }, error: error => {
      this.dataShare.closeDialogBox();
      this.util.setToast('Creative could not be deleted.', 'error');
    }});
  }

  editPane() {
    if (this.permission !== 'edit' && this.permission !== 'admin') {
      this.util.setToast('You do not have permission to edit this creative.', 'error');
      return;
    }
    this.openEditPane.emit({ permission: this.permission });
  }

  closeNav(doRedirection = false) {
    this.closePane.emit(false);
    
    if (doRedirection) {
      this.router.navigate(['/creatives/creativeDetail', this.id]);
    }
  }
}
