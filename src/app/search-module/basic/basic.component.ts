import { Component, AfterViewInit, ViewChild, ElementRef, HostListener, Renderer2, ChangeDetectorRef, Inject } from '@angular/core';
import { FormControl } from '@angular/forms';
import { ApiService } from 'src/app/_services/api.service';
import { HttpErrorResponse } from '@angular/common/http';
import { SearchConfig } from '../_config/search.config';
import { Router } from '@angular/router';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { Utility } from 'src/app/_helper/utils';
import { SearchHistory } from './searchHistory.model';
import { TexthighlightPipe } from 'src/app/_pipes/highlight/texthighlight.pipe';
import { WizardComponent } from 'src/app/wizard-module/wizard/wizard.component';
import { BsModalService } from 'ngx-bootstrap/modal';
import { DOCUMENT } from '@angular/common';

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
	modelWiseSearchHistory: Array<any> = new Array<any>();
	modelSearchResult = {};
	modelSearchCount = {};
	isSearchEmpty = true;
	basicSearchFetch = false;
	advanceSearchFetch = false;
	placeholder = 'anything';
	tooltip: HTMLElement;
	offset = 10;

	featureSearchFlag = false;
	featureSearch = [];


	constructor(private api: ApiService,
		private router: Router,
		private dataShare: DataShareService,
		private highlight: TexthighlightPipe,
		private renderer: Renderer2,
		private cell: ElementRef,
		private modalService: BsModalService,
		private cdr: ChangeDetectorRef,
		@Inject(DOCUMENT) private document: Document) {
		this.getActiveSearchModels();
		this.renderer.setStyle(this.document.body, 'overflow-y', 'hidden');
	}

	ngAfterViewInit() {
		setTimeout(() => this.inputSearchField.nativeElement.focus());
		this.onKeySearch();
		this.cdr.detectChanges();
	}

	onKeySearch(event: any = null) {
		if (this.inputSearchField) {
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
			if (this.toggle) {
				this.search({ 'start': this.nextUrl });
			} else {
				this.getSearchHistory(this.nextUrl);
			}
		}
	}

	getActiveSearchModels() {
		this.api.getActiveSearchModel().subscribe(results => {
			this.searchModels = results;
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
			this.placeholder = this.activeModel['name'].toLowerCase();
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
			} else {
				this.getSearchHistory();
			}
		}
	}

	getModelWiseResult() {
		if (this.searchInput.value) {
			this.isSearchEmpty = true;
			let count = 0;
			this.searchModels.forEach(model => {
				model['SearchResultLength'] = 3;
				let searchFields = '';
				if (model['basic_search_fields_dataKeys']) {
					model['basic_search_fields_dataKeys'].split(',').forEach(field => {
						searchFields += ',$' + field;
					});
					searchFields = '&search_fields=' + searchFields.substring(1);
				}
				const searchTerm = model.url + "search=" + this.searchInput.value + "&length=3" + searchFields;
				this.api.getBaseURL(searchTerm).subscribe(result => {
					this.modelSearchResult[model.model] = result['results'];
					this.modelSearchCount[model.model] = result['recordsTotal'];
					count += 1;
					if (result['results'].length > 0) {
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
			}, 500)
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
		this.navigations(data, searchTerm.id);
	}

	actionOnSearch(searchTerm) {
		let data = new SearchHistory();
		let value = {};
		if (!this.toggle && (!this.searchInput.value || (this.searchInput.value && this.searchInput.value.length == 0))) {
			Object.assign(value, searchTerm['value']);
			data.content_type = searchTerm['content_type'];
			if (searchTerm['value'].hasOwnProperty('logoImage') && searchTerm['value']['logoImage'].startsWith('#')) {
				value['logoImage'] = null;
			} else {
				value['logoImage'] = searchTerm['value']['logoImage'];
			}
			data.value = value;
		} else {
			data.content_type = this.activeModel['model'];
			if (typeof searchTerm.value === 'object') {
				// Advance search history navigation
				Object.assign(value, searchTerm['value']);
			} else {
				// Advance search result navigation
				Object.assign(value, searchTerm);
			}
			data.value = value;
		}

		 if(data.value && data.value.name && data.value.id) {
		   this.api.postSearchHistory(data).subscribe();
		 }
		this.navigations(data, data.value.id);
	}

	navigations(data, id) {
		const action = this.searchModels.find(el => el.model === data['content_type']);
		if (action) {
			switch (action.controlType) {
				case (SearchConfig.LINK):
					if (typeof action.actionPoint === 'string' || action.actionPoint instanceof String) {
						const url = action.actionPoint.toString().concat(id.toString());
						window.open(url, '_blank');
					}
					break;
				case (SearchConfig.SEARCH_FEATURES):			
					if (data && data.hasOwnProperty('value')) {
						this.openCreateWizard(data['value']);
					}
					break;
			}
		}
	}

	openCreateWizard(config) {
		if (config && config.type) {
			switch (config.type) {
				case 'formWizard':
					localStorage.removeItem(config.sessionStorage);
					this.modalService.show(WizardComponent, {
						id: 12, class: 'modal-lg m-0 w-100 h-100 mw-100 wizard',
						ignoreBackdropClick: true, keyboard: false, initialState: { name: config.key }
					});
					this.modalService.hide(55);
					break;
				case 'sidePane':
					this.dataShare.toggleAddState({ 'isOpened': true, 'activeURL': this.router.url, 'key': config.key, 'navigationUrl': config.redirectionURL });
					this.modalService.hide(55);
					break;
				case 'lineItemWizard':
					localStorage.removeItem(config.sessionStorage);
					this.dataShare.toggleWizardState({ 'open': true, 'id': null, 'type': config.formName, 'title': config.name, 'createAnother': true, 'customDisplayData': false });
					this.modalService.hide(55);
					break;
				case 'link':
					if (config.hasOwnProperty('redirectionURL')) {
						window.open(config.redirectionURL, '_blank');
					}
					break;
				case 'routeLink':
					if (config.hasOwnProperty('redirectionURL')) {
						this.modalService.hide(55);
						this.router.navigateByUrl(config.redirectionURL);
					}
					break;
				default:
					break;
			}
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
			if (this.toggle) {
				this.modelWiseSearchHistory = this.basicSearchHistory.filter(history => history.content_type === this.activeModel['model']);
			}
			setTimeout(res => {
				this.basicSearchFetch = true;
			}, 500)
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

	ngOnDestroy(){
		this.renderer.setStyle(this.document.body, 'overflow-y', 'scroll');
	}
}
