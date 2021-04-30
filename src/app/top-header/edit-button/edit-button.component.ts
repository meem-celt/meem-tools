import { AfterViewInit, Component, OnInit } from '@angular/core';
import { NavigationEnd, Router } from '@angular/router';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { EditButton } from './editButton';
import { PageComponentActionsService } from 'src/app/_services/pageConfig.service';
import { BsModalService } from 'ngx-bootstrap/modal';
import { WizardComponent } from 'src/app/wizard-module/wizard/wizard.component';

@Component({
  selector: 'app-edit-button',
  templateUrl: './edit-button.component.html',
  styleUrls: ['./edit-button.component.scss']
})
export class EditButtonComponent implements AfterViewInit {
  editConfig: {};

  constructor(private router: Router,
    private modalService: BsModalService,
    private dataShare: DataShareService,
    private pageConfig: PageComponentActionsService) { }

  ngAfterViewInit(): void {
    this.config(this.router.url.split("/").splice(0, this.router.url.split("/").length - 1).join("/"));
    this.router.events.subscribe((val) => {
      if (val instanceof NavigationEnd) {
        this.config(val.url.split("/").splice(0, val.url.split("/").length - 1).join("/"));
      }
    });
  }

  config(url) {
    this.pageConfig.getButtonConfig().subscribe(result => {
      let buttonConfig = result.filter(el => el['identitfier'] === url && el['isEdit']);
      if(buttonConfig.length > 0) {
        this.editConfig = buttonConfig[0];
      } else {
        this.editConfig = null;
     }
   });
  }

  toggleEdit(config) {
    let routes = this.router.url.split('/');
    let id = routes[routes.length - 1];
    if (config && config.type) {
      switch (config.type) {
        case 'formWizard':
          localStorage.removeItem(config.sessionStorage);
          this.modalService.show(WizardComponent, { id: 12, class: 'modal-lg m-0 w-100 h-100 mw-100 wizard', 
                ignoreBackdropClick: true, keyboard: false, initialState: {name: config.key, id: id}});  
          break;
        case 'lineItemWizard':
          this.dataShare.toggleWizardState({'open': true, 'id': id, 'type': config.type, 'title': 'Line Item', 'createAnother': false, 'customDisplayData': false });
          break;
        case 'sidePane':
          this.dataShare.toggleEditPaneState({'isOpened': true, 'activeURL': this.router.url});
          break;
        default:
          break; 
      }
    }
  }

}
