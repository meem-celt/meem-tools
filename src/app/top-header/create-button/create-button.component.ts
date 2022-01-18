import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, NavigationEnd, Router } from '@angular/router';
import { ApiService } from 'src/app/_services/api.service';
import { ClientNameConventionService } from 'src/app/_services/clientNameConvention.service';
import { CreateButton } from './createButton';
import { DatatableUrlReform } from '../../_utility/DatatableUrlReform';
import { PageComponentActionsService } from 'src/app/_services/pageConfig.service';
import { UtilsService } from 'src/app/_services/utils.service';
import { Utility } from 'src/app/_helper/utils';

@Component({
  selector: 'app-create-button',
  templateUrl: './create-button.component.html',
  styleUrls: ['./create-button.component.scss']
})
export class CreateButtonComponent implements OnInit {
  createConfig = [];
  adserverList = [];
  isConfigDisabled = false;
  urlId;
  activeUrl;
  isDisabled = false;

  constructor(
    private service: ApiService,
    public router: Router,
    private clientNameService: ClientNameConventionService,
    private pageConfig: PageComponentActionsService,
    private utilService: UtilsService) { }

  ngOnInit() {
    this.getAdServerList();
    this.config(this.router.url);
    this.router.events.subscribe((val) => {
      if (val instanceof NavigationEnd) {
        this.createConfig = [];
        this.config(val.url);
      }
    });
  }

  getAdServerList() {
    this.service.getBaseURL('core/adServer/?fields=id,name&ordering=id&isActive=true&is_deleted=false').subscribe(result => {
      if (result.results && result.results.length > 0) {
        this.adserverList = result.results.map(element => {
          return {
            "name": "Create Goal Template - ".concat(element.name),
            "key": CreateButton.createGoalTemplate.concat(element.name)
          }
        });;
      }
    });
  }

  config(url) {
    [this.activeUrl, this.urlId] = Utility.getIdAndUrl(this.router.url.split("?")[0]);
    this.pageConfig.getButtonConfig(this.activeUrl).subscribe(result => {
      if (result) {
        let buttonConfig = [];
        result.reverse().forEach(el => {
          let isConfigEdit = el['identifier'].findIndex(config => config.name === 'isEdit');
          if (isConfigEdit === -1) {
            buttonConfig.push(el);
          }
        });
        this.getButtonsAfterChecks(buttonConfig).then(result => {
          buttonConfig = result;
          if (buttonConfig.length > 0) {
            this.createConfig = buttonConfig;          
            this.createConfig.forEach(element => {
              this.clientNameService.getClientNameConventions().subscribe(result => {
                if (result && Array.isArray(result)) {
                  const index = result.findIndex(el => el.identifiers.toLowerCase() === element.name.toLowerCase());
                  if (index >= 0) {
                    element['name'] = result[index]['value'].toString();
                  }
                }
                return element;
              })
            });
            this.checkIfButtonConfigHidden();
          } else {
            this.createConfig = [];
          }
        });
      }
    });
  }

  async getButtonsAfterChecks(buttons) {
    let updatedButtons = [];
    for (let button of buttons)  {
      if (button['meta'] && button['meta']['buttonAdditionalCheck']) {
        for (let el of button['meta']['buttonAdditionalCheck']) {
          if (this.activeUrl.includes(el['route'])) {
            let url = DatatableUrlReform.urlReform(el.url + this.urlId);
            await this.service.getTabCount(url).toPromise().then(result => {
              if (result > 0) {
                updatedButtons.push(button);
              }
            })
          }
        }
      } else {
        updatedButtons.push(button);
      }
    }
    return updatedButtons;
  }

  async toggle(config) {
    if (!this.isDisabled) {
      if (config && config.type) {
        await this.utilService.disableCreateorEditButton(config, this.activeUrl).then(isDisabled => {
          if (isDisabled) {
            this.isConfigDisabled = isDisabled;
            if (config['snackbarMessage']) {
              this.utilService.setToast(config['snackbarMessage'],'error');
            }
            return;
          }
        });
  
        if (!this.isConfigDisabled) {
          this.utilService.setCreateEntityForm(config);
        } else {
          this.isConfigDisabled = false;
        }
      }

      setTimeout(() => {
        this.isDisabled = false;
      }, 2000);
    }
  }

  async checkIfButtonConfigHidden() {
    this.createConfig = await this.createConfig.reduce(async (urlFn, createButtonConfig)  => {
      let result = await this.utilService.isCreateButtonHidden(createButtonConfig, this.activeUrl);
      if(result) {
        return urlFn;
      }
        return (await urlFn).concat(createButtonConfig);
    }, []);
  }
} 
