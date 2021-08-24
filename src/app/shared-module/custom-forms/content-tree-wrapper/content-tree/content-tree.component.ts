import { Component, ViewChild, OnInit, Input, Output, EventEmitter } from '@angular/core';
import { ApiService } from '../../../../_services/api.service';
import { FormGroup } from '@angular/forms';
import { ITreeOptions, TreeComponent, ITreeState } from '@circlon/angular-tree-component';
import { TexthighlightPipe } from 'src/app/_pipes/highlight/texthighlight.pipe';

@Component({
  selector: 'app-content-tree',
  templateUrl: './content-tree.component.html',
  styleUrls: ['./content-tree.component.scss']
})
export class ContentTreeComponent implements OnInit {

  treeState: ITreeState;

  level = 0;
  parent = 0;
  search: boolean = false;
  executed: boolean = false;
  rateCardResult = null;

  @Input() collapseAll: boolean;
  @Input() expandAll: boolean;
  @Input() searchString: string;
  @Input() rateCardId: number;
  @Input() rateCardJourney: number;
  @Input() form: FormGroup;

  @Output() resetExpandCollapse = new EventEmitter<boolean>(false);
  @ViewChild('tree', { static: false }) treeComponent: TreeComponent
  constructor(
    private service: ApiService,
    private highlight:  TexthighlightPipe
  ) { }

  nodes;
  options: ITreeOptions = {
    hasChildrenField: 'has_children',
    getChildren: (node) => {
      return this.getChildNodes(node.data.level + 1, node.data.id);
    },
  };


  ngOnChanges(changes) {
    if (changes && changes.searchString) {
      if (changes.searchString.currentValue.length > 0) {
        this.getNodesWithSearch(this.searchString)
      } else {
        this.getNodes();
      }
    }
  }

  ngOnInit(): void {
    this.getNodes();
    this.executed = false;
  }

  handleRadioChange(evt, node) {
    if (evt !== undefined) {
      let target = evt['target'];
      if (target) {
        this.service.getRateCardValues(node.id).subscribe(result => {
          this.rateCardResult = result;
          this.executed = true;
        })
      } else {
        this.rateCardResult = null;
      }
    }
  }

  getInnerHTML(data, index) {
    var elmnt = document.getElementById("data-search-" + index);
    data.name = data.journeyPathString ? data.journeyPathString : data.name;
    return this.highlight.transform(data, this.searchString, elmnt.offsetWidth, false);
  }

  getNodesWithSearch(search) {
    this.search = true;
    let params = `?search=${search}&noPagination=true&ordering=level&fields=id,name,level,has_children,rates,isHidden,journeyPathString`;
    this.service.getRateCardElements(params).then(cards => {
      this.nodes = cards;
    })
  }

  getNodes() {
    this.search = false;
    let params = `?noPagination=true&ordering=level&level=0&fields=id,name,level,has_children,rates,isHidden`;
    this.service.getRateCardElements(params).then(cards => {
      this.nodes = cards;
      this.nodes = this.nodes.filter(node => !node.isHidden);
    });
    this.executed = false;
  }

  getChildNodes(level, id) {
    this.search = false;
    let params = `?noPagination=true&ordering=level&level=${level}&fields=id,name,level,has_children,rates${id === 0 ? '' : `&parent=${id}`}`;
    return this.service.getRateCardElements(params).then(cards => {
      return cards;
    })
  }
}