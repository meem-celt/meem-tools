import { Component, AfterViewInit, ViewChild, ElementRef, HostListener, Renderer2, ChangeDetectorRef } from '@angular/core';
import { FormControl } from '@angular/forms';
import { ApiService } from 'src/app/_services/api.service';
import { HttpErrorResponse } from '@angular/common/http';
import { SearchConfig } from '../_config/search.config';
import { Router } from '@angular/router';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { Utility } from 'src/app/_helper/utils';
import { SearchHistory, SerachValue } from './searchHistory.model';
import { TexthighlightPipe } from 'src/app/_pipes/highlight/texthighlight.pipe';
 
@Component({
 selector: 'app-basic',
 templateUrl: './basic.component.html',
 styleUrls: ['./basic.component.scss']
})
export class BasicComponent implements AfterViewInit {
 @ViewChild('inputSearchField', { static: true }) inputSearchField: ElementRef;
 searchInput = new FormControl();
 toggle = false;
 timeout: any = null;
 searchModels = [];
 
 nextUrl = 0;
 
 // advanced
 showDropDown = false;
 activeModel: any;
 activeFilter: Array<string> = [];
 avaiableFilters: any;
 searchUrl: string;
 advancedSearchResult: Array<any> = new Array<any>();
 advancedResultCount: number;
 
 //basic
 basicSearchHistory: Array<any> = new Array<any>();
 modelWiseSeacrHistory: Array<any> = new Array<any>();
 modelSearchResult = {};
 modelSearchCount = {};
 isSearchEmpty = true;
 basicSearchFetch = false;
 advanceSearchFetch = false;
 placeholder = 'anything';
 tooltip: HTMLElement;
 offset = 10;
  constructor(private api: ApiService,
   private router: Router,
   private dataShare: DataShareService,
   private highlight:  TexthighlightPipe,
   private renderer: Renderer2,
   private cell: ElementRef,
   private cdr: ChangeDetectorRef) {
     this.getActiveSearchModels();
 }
 
 ngAfterViewInit() {
   setTimeout(() => this.inputSearchField.nativeElement.focus());
   this.onKeySearch();
   this.cdr.detectChanges();
 }
 
 onKeySearch(event: any = null) {
   if(this.inputSearchField){
   this.advanceSearchFetch = false;
   this.basicSearchFetch = false;
   clearTimeout(this.timeout);
   var $this = this;
   this.timeout = setTimeout(function () {
       $this.toggleView();
   }, 500);
 }
 }
 
 @HostListener('scroll')
 scrollHandlerBasic() {
   this.scroller('basicResult');
 }
 
 @HostListener('scroll')
 scrollHandlerAdvance() {
   this.scroller('advancedResult');
 }
 
 scroller(id) {
   let obj = document.getElementById(id);
   let objScrollHeight = Math.round((obj.scrollTop) * 100) / 100;
   if ((objScrollHeight) === (obj.scrollHeight - obj.offsetHeight) && this.nextUrl) {
     if(this.toggle) {
       this.search({'start': this.nextUrl});
     } else {
       this.getSearchHistory(this.nextUrl);
     }
   }
 }
 
 getActiveSearchModels() {
   this.api.getActiveSearchModel().subscribe(results => {
     results.forEach(result => {
       const t = {
         name: result['name'],
         url: result['url'] + 'search=',
         model: result['content_type']['model'],
         icon_classes: result['icon_classes']
       };
       this.searchModels.push(t);
     });
     this.activeModel = this.searchModels[0];
   });
 }
 
 toggleView() {
   this.basicSearchHistory = [];
   this.advancedSearchResult = [];
   this.modelSearchResult = {};
   this.modelSearchCount = {};
   this.nextUrl = 0;
 
   if (this.toggle) {
     this.placeholder = this.activeModel['name'].toLowerCase( );
     this.api.getAdvanceSearchFilter(this.activeModel['model']).subscribe(result => {
       this.avaiableFilters = result[0].fields;
       if (this.searchInput.value) {
         this.advanceSearchFetch = false;
         this.searchUrl = result[0].url;
         this.search();
       } else {
         this.basicSearchFetch = false;
         this.getSearchHistory();
       }
     });
   } else {
     this.placeholder = 'anything';
     this.basicSearchFetch = false;
     if (this.searchInput.value) {
       this.getModelWiseResult();
       this.getFeatures();
     } else {
       this.getSearchHistory();
     }
   }
 }

 getFeatures() {
   if (this.searchInput.value) {
    this.api.getBaseURL('cosmetix/globalFeatureSearch/?search=' + this.searchInput.value).subscribe(result => {

    });
   }
 }
 
 getModelWiseResult() {
   if (this.searchInput.value) {
     this.isSearchEmpty = true;
     let count = 0;
     this.searchModels.forEach(model => {
       model['SearchResultLength'] = 3;
       const searchTerm = model.url + this.searchInput.value;
       this.api.getBaseURL(searchTerm).subscribe(result => {
         this.modelSearchResult[model.model] = result['results'];
         this.modelSearchCount[model.model] = result['recordsTotal'];
         count += 1;
         if(result['results'].length > 0) {
          this.isSearchEmpty = false;
         }
          if (count === this.searchModels.length) {
            this.basicSearchFetch = true;
            this.cdr.detectChanges();
          }
       });
     });
   }
 }
 
 search(params = {}) {
   if (this.searchInput.value) {
     if (this.activeFilter.length === 0) {
       params['search'] = this.searchInput.value;
     } else {
       this.activeFilter.forEach(val => {
         params[val] = this.searchInput.value;
       });
     }
   }
   this.api.getBaseURL(this.searchUrl + this.api.toQueryParams(params)).subscribe(result => {
     if (result['previous'] == null) {
       this.advancedSearchResult = result['results'];
     } else {
       this.advancedSearchResult = this.advancedSearchResult.concat(result['results']);
     }
     this.advancedResultCount = result['recordsTotal'];
     if (result['next'] !== null) {
       this.nextUrl += 10;
     } else {
       this.nextUrl = null;
     }
     setTimeout(res => {
       this.advanceSearchFetch = true;
     },500)
   }, (error: HttpErrorResponse) => {
     if (error.status === 400) {
       this.advancedSearchResult = [];
       this.nextUrl = null;
     this.advancedResultCount = 0;
     }
   });
 }
 
 isActiveFilter(key) {
   const index = this.activeFilter.indexOf(key);
   return index >= 0 ? true : false;
 }
 
 updateActiveFilter(key) {
   const index = this.activeFilter.indexOf(key);
   if (index >= 0) {
     this.activeFilter.splice(index, 1);
   } else {
     this.activeFilter = [];
     this.activeFilter.push(key);
   }
 }
 
 action(searchTerm, model) {
   let data = new SearchHistory();
 
   data.content_type = model;
   data['value'] = searchTerm;
   this.api.postSearchHistory(data).subscribe();
   this.navigations(model, searchTerm.id);
 }
 
 actionOnSearch(searchTerm) {
   let data = new SearchHistory();
   let value = new SerachValue();
   if (!this.toggle && (!this.searchInput.value || (this.searchInput.value && this.searchInput.value.length == 0))) {
     data.content_type = searchTerm['content_type'];
     value.id = searchTerm['value']['id'];
     value.name = searchTerm['value']['name'];
     if(searchTerm['value'].hasOwnProperty('logoImage') && searchTerm['value']['logoImage'].startsWith('#')) {
       value.logoImage = null;
     } else {
       value.logoImage = searchTerm['value']['logoImage'];
     }
     data.value = value;
   } else {
     
     data.content_type = this.activeModel['model'];
     if (typeof searchTerm.value === 'object') {
       // Advance search history navigation
       value.id = searchTerm.value['id'];
       value.name = searchTerm.value['name'];
       value.logoImage = searchTerm.value['logoImage'];
     } else {
       // Advance search result navigation
       value.id = searchTerm['id'];
       value.name = searchTerm['name'];
       value.logoImage = searchTerm['logoImage'];
     }
     data.value = value;
   }

   if(data.value && data.value.name && data.value.id) {
     this.api.postSearchHistory(data).subscribe();
   }
   this.navigations(data['content_type'], data.value.id);
 }
 
 navigations(model, id) {
   const action = SearchConfig.SEARCH_ACTION[model];
   if (action) {
     switch(action.type) {
       case (SearchConfig.LINK):
         if (typeof action.url  === 'string' || action.url  instanceof String) {
           window.open(action.url + id, '_blank');
         }
         break;
     }
     this.closeDialog();
   }
 }
 
 getSearchHistory(length = 0) {
   this.api.getSearchHistory(length).subscribe(result => {
     result['results'] = this.randomColorLogo(result['results']);
     if (result['previous'] == null) {
       this.basicSearchHistory = result['results'];
     } else {
       this.basicSearchHistory = this.basicSearchHistory.concat(result['results']);
     }
     if (result['next']) {
       this.nextUrl += 10;
     } else {
       this.nextUrl = null;
     }
     if(this.toggle) {
       this.modelWiseSeacrHistory  = this.basicSearchHistory.filter(history => history.content_type === this.activeModel['model']);
     }
     setTimeout(res => {
       this.basicSearchFetch = true;
     },500)
   });
 }

 randomColorLogo(results) {
   const contentTypeAllowed = ['agency', 'advertiser', 'brand'];
   results.forEach(result => {
     if ('content_type' in result && result['content_type']) {
       if ((!Utility.validURL(result['value']['logoImage']) || result['value']['logoImage'] == null) && contentTypeAllowed.includes(result['content_type'])) {
         result['value']['logoImage'] = Utility.getRandomColor();
       }
     }
   });
   return results;
 }
 
 showMore(model) {
   this.activeModel = model;
   this.toggle = true;
   this.toggleView();
 }
 
 closeDialog() {
   this.dataShare.toggleGlobalSearch(false);
 }
 
 getInnerHTML(data, index) {
   var elmnt = document.getElementById("data-search-" + index);
   if (data.value && data.content_type) {
     return this.highlight.transform(data.value, this.searchInput.value, elmnt.offsetWidth);
   } else {
     return this.highlight.transform(data, this.searchInput.value, elmnt.offsetWidth);
   }
 }
 
 onMouseEnter(data, index) {
   if (data && data.toolTipText) {
     this.show(data.toolTipText, index);
   } else if (data && data.value && data.value.toolTipText) {
     this.show(data.value.toolTipText, index);
   } else {
     if (this.tooltip) {
       this.hide();
     }
   }
 }
 
 onMouseLeave() {
   this.hide();
 }
 
 show(text, index) {
   this.create(text);
   this.setPosition(index);
   this.renderer.addClass(this.tooltip, 'tooltip');
   this.renderer.addClass(this.tooltip, 'ng-tooltip-show');
 }
 
  hide() {
    if (this.tooltip) {
      this.renderer.removeClass(this.tooltip, 'ng-tooltip-show');
      this.renderer.removeClass(this.tooltip, 'tooltip');
      window.setTimeout(() => {
        this.renderer.removeChild(document.body, this.tooltip);
        let doc = document.getElementsByClassName('ng-tooltip ng-tooltip-top');
        for (let i = 0; i <= doc.length; i++) {
          this.renderer.removeChild(document.body, doc[0]);
        }
        this.tooltip = null;
      });
    }
  }
 
 create(text) {
   this.tooltip = this.renderer.createElement('span');
   this.renderer.appendChild(
     this.tooltip,
     this.renderer.createText(text) // textNode
   );
   this.renderer.appendChild(document.body, this.tooltip);
   this.renderer.addClass(this.tooltip, 'ng-tooltip');
 }
 
 setPosition(index) {
   const elmnt = document.getElementById("data-row-" + index);
   let paddingTop = 0;
   const hostPos = this.cell.nativeElement.getBoundingClientRect();
   const tooltipPos = this.tooltip.getBoundingClientRect();
   const scrollPos = window.pageYOffset || document.documentElement.scrollTop || document.body.scrollTop || 0;
   let style = getComputedStyle(this.cell.nativeElement);
   if (style.paddingTop) {
     paddingTop = parseInt(style.paddingTop.split('p')[0]);
   }
   //topPosition
   let topForTopTooltip = hostPos.top - tooltipPos.height - this.offset + scrollPos + paddingTop;
   let leftForTopTooltip = hostPos.left + (hostPos.width - tooltipPos.width) / 2;
 
   this.renderer.setStyle(this.tooltip, 'top', `${topForTopTooltip + elmnt.offsetTop + 2 * elmnt.offsetHeight - (elmnt.parentElement.scrollTop)}px`);
   this.renderer.setStyle(this.tooltip, 'left', `${leftForTopTooltip}px`);
   this.renderer.addClass(this.tooltip, `ng-tooltip-top`);
   this.renderer.setStyle(this.tooltip, `z-index`, 10000);
 }

 getContentIcon(model) {
  return this.searchModels.find(el => el.model === model)['icon_classes'];
 }

 isHTMLString(value) {
   if (value && (value.includes("<div") || value.includes("<span"))) {
     return true;
   }
   return false;
 }
 
}
