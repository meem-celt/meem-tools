import { Component, ViewChild, OnInit, Input, Output, EventEmitter, ChangeDetectorRef, SimpleChanges } from '@angular/core';
import { ApiService } from '../../../../_services/api.service';
import { ITreeOptions, TreeComponent, ITreeState } from '@circlon/angular-tree-component';
import { RateMatrixModalComponent } from './rate-matrix-modal/rate-matrix-modal.component';
import { TexthighlightPipe } from 'src/app/_pipes/highlight/texthighlight.pipe';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { Utility } from 'src/app/_helper/utils';
import { lastValueFrom, Subscription } from 'rxjs';

@Component({
  selector: 'app-rate-card-tree',
  templateUrl: './rate-card-tree.component.html',
  styleUrls: ['./rate-card-tree.component.scss']
})
export class RateCardTreeComponent implements OnInit {
  @ViewChild('rateMatrixModal', { static: false }) rateMatrixModal: RateMatrixModalComponent;
  @ViewChild('tree', { static: false }) treeComponent: TreeComponent;
  @Output() resetExpandCollapse = new EventEmitter<boolean>(false);
  @Output() treeLoaded = new EventEmitter<boolean>(false);
  @Input() collapseAll: boolean;
  @Input() expandAll: boolean;
  @Input() searchString: string;
  @Input() rateCardId: number;
  @Input() rateCardJourney: number;
  @Input() initialLoad: boolean;
  @Input() disabled: boolean = false;
  treeState: ITreeState;
  level = 0;
  parent = 0;
  search: boolean = false;
  rateCardResult = null;
  nodes: any;
  options: ITreeOptions = {
    hasChildrenField: 'has_children',
    getChildren: (node) => {
      return this.getChildNodes(node.data.level + 1, node.data.id);
    },
  };
  rateSubscription: Subscription

  constructor(
    private service: ApiService,
    private highlight:  TexthighlightPipe,
    private cdr: ChangeDetectorRef,
    private dataShare: DataShareService
  ) { }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes && changes.rateCardJourney && changes.rateCardJourney.currentValue 
      && changes.rateCardJourney.currentValue.length > 0 && !changes.initialLoad
      && !Utility.arrayDeepEqual(changes.rateCardJourney.currentValue, changes.rateCardJourney.previousValue)) {
      this.preselectRateCard(changes.rateCardJourney.currentValue);
    }
    if (changes && changes.collapseAll && changes.collapseAll.currentValue === true) {
      this.treeComponent.treeModel.collapseAll();
      this.resetExpandCollapse.emit(true);
    }
    if (changes && changes.expandAll && changes.expandAll.currentValue === true) {
      this.treeComponent.treeModel.expandAll();
      this.resetExpandCollapse.emit(true);
    }
    if (changes && changes.searchString) {
      if (changes.searchString.currentValue.length > 0) {
        this.getNodesWithSearch(this.searchString)
      } else if (!changes.searchString.firstChange) {
        this.getNodes();
      }
    }
  }

  ngOnInit(): void {
    this.getNodes();
  }

  handleRadioChange(evt: any, node: any) {
    if (evt !== undefined) {
      let target = evt['target'];
      if (target) {
        this.service.getRateCardValues(node.id).subscribe(result => {
          if (!this.initialLoad) {
            this.dataShare.setRateCardJourney(result);
            this.treeLoaded.emit(true);
          } else {
            this.rateCardResult = result;
            this.rateMatrixModal.openModal();
          }
          this.cdr.detectChanges();
        })
      } else {
        this.rateCardResult = null;
        this.cdr.detectChanges();
      }
    }
  }

  preselectRateCard(path: any) {
    if (Array.isArray(path)) {
      let expandedNodeIds = {};
  
      path.forEach((node) => {
        if (node.id !== path[0].id) {
          expandedNodeIds[node.id] = true;
        }
      })
  
      this.treeState = {
        ...this.treeState,
        focusedNodeId: path[0],
        expandedNodeIds
      };

      if (!this.initialLoad) {
        let timer = setInterval(() => {
          let element = <HTMLInputElement>(document.getElementById(`radio-${path[0].id}`));
          if (element) {
            clearInterval(timer);
            element.click();
            this.cdr.detectChanges();
          }
        }, 500);
        setTimeout(() => {
          clearInterval(timer);
          this.treeLoaded.emit(true);
          this.cdr.detectChanges();
        }, 3000);
      }
    }
  }

  getInnerHTML(data: any, index: number) {
    var elmnt = document.getElementById("data-search-" + index);
    data.name = data.journeyPathString ? data.journeyPathString : data.name;
    return this.highlight.transform(data, this.searchString, elmnt.offsetWidth, false);
  }

  getNodesWithSearch(search) {
    if (this.rateSubscription) this.rateSubscription.unsubscribe();
    this.search = true;
    let params = `?search=${search}&noPagination=true&ordering=level,id&isHidden=false&fields=id,name,level,has_children,rates,isHidden,journeyPathString`;
    this.rateSubscription = this.service.getRateCardElements(params).subscribe(cards => {
      this.nodes = cards;
      this.cdr.detectChanges();
    });
  }

  getNodes() {
    this.search = false;
    let params = `?noPagination=true&isHidden=false&ordering=level,id&level=0&fields=id,name,level,has_children,rates,isHidden`;
    lastValueFrom(this.service.getRateCardElements(params)).then(cards => {
      this.nodes = cards;
      this.preselectRateCard(this.rateCardJourney);
      this.cdr.detectChanges();
    });
  }

  getChildNodes(level: number, id: number) {
    this.search = false;
    let params = `?noPagination=true&ordering=level,id&isHidden=false&level=${level}&fields=id,name,level,has_children,isHidden,rates${id === 0 ? '' : `&parent=${id}`}`;
    return lastValueFrom(this.service.getRateCardElements(params)).then(cards => {
      return cards;
    });
  }
}
