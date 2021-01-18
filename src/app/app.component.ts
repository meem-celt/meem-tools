import { Component, HostListener } from '@angular/core';
import { Router, NavigationEnd, ActivatedRoute } from '@angular/router';
import { BsModalService } from 'ngx-bootstrap/modal';
import { BasicComponent } from './search-module/basic/basic.component';
import { DataShareService } from './_services/dataShare.service';
import { MessagingService } from './_services/messaging.service';
import { BreadcrumbService } from './_services/breadcrumb.service';
import { SnackbarService } from './snackbar/service/snackbar.service';
@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss']
})
export class AppComponent {
  title = 'voiro-frontend';
  loaded: boolean = false;
  isLoginPage: boolean;
  message;
  addButtonToggle = false;
  editButtonToggle = false;
  paneKey: string;
  editID: number;


  constructor(private router: Router,
    private modalService: BsModalService,
    private dataShare: DataShareService,
    private messagingService: MessagingService,
    private breadcrumbService: BreadcrumbService,
    private snackbar: SnackbarService,
    private route: ActivatedRoute) {
    this.router.events.forEach((event:any) => {
      if (event instanceof NavigationEnd) {
        if (event.id === 1 && event.url === event.urlAfterRedirects) {
          let crumbs = JSON.parse(localStorage.getItem('breadcrumbs'));
          this.breadcrumbService.setArray(crumbs);
        }
        if(event['url'] === '/') {
          this.router.navigateByUrl('core');
        }
        if (event['url'].includes('/login') || event['urlAfterRedirects'].includes('/login')) {
          this.isLoginPage = true;
        } else {
          this.isLoginPage = false;
          this.callFCMService();
        }
        setTimeout(() => {
          this.loaded = true;
        }, 200);
      }
    });
    this.dataShare.getToggleGlobalSearch().subscribe(result => {
      if (!result) {
        this.modalService.hide(1);
      }
    });
    this.dataShare.getToggleAddState().subscribe(result => {
      this.addButtonToggle = result['isOpened'];
      this.paneKey = result['key'];
    });
    this.dataShare.getToggleEditPaneFomDTState().subscribe(result => {
      if (result) {
        this.editButtonToggle = result['isOpened'];
        this.editID = result['id'];
        this.paneKey = result['key'];
      }
    });
    this.showSnackBar();
    this.getRightPane();
  }

  getRightPane() {
    this.route.queryParams.subscribe(params => {
      if (params.hasOwnProperty('createRightPane') && params['createRightPane'] !== null) {
        this.dataShare.toggleAddState({'isOpened': true, 'key': params['createRightPane'] });
      }
    });
  }

  callFCMService() {
    this.messagingService.requestPermission();
    this.messagingService.receiveMessage();
    this.message = this.messagingService.currentMessage;
  }


  @HostListener('window:keydown', ['$event'])
  onKeyPress(event: KeyboardEvent) {
    if ((event.ctrlKey || event.metaKey) && event.keyCode == 83 && (event.shiftKey) && !this.isLoginPage) {
      this.modalService.show(BasicComponent, { class: 'search-modal rounded' });
    }
  }

  showSnackBar() {
    this.dataShare.getSnackBarShow().subscribe((result: any) => {
      this.snackbar.add(result);
    });
  }

}