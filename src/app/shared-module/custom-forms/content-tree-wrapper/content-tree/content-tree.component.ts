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

  @Input() searchString: string;
  @Input() clearAll: boolean;
  @Input() form: FormGroup;
  @Input() tab: string;
  @ViewChild(`tree`, { static: false }) treeComponent: TreeComponent

  constructor(
    private service: ApiService,
    private highlight:  TexthighlightPipe
  ) { }

  nodes;
  options: ITreeOptions = {
    useCheckbox: true,
    hasChildrenField: 'hasChildren',
    getChildren: (node) => {
      return this.getChildNodes(node.data.level + 1, node.data.id);
    },
  };

  ngOnInit(): void {
    this.getNodes();
  }

  ngOnChanges(changes) {
    if (changes && changes.clearAll && changes.clearAll.currentValue === true) {
      this.treeState = {
        ...this.treeState,
        selectedLeafNodeIds: {}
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
    let params = `?search=${search}&noPagination=true&ordering=level&`;
    this.service.getVPShareElements(params).then(cards => {
      this.nodes = cards;
    })
  }

  isChecked(state) {
    let val = {...this.form.controls['contentTree'].value};
    val[this.tab.toLowerCase()] = [];
    Object.keys(state.selectedLeafNodeIds).forEach(node => {
      let opt = this.nodes.find(opt => opt.id === node);
      val[this.tab.toLowerCase()].push(opt);
    })
    this.form.controls['contentTree'].setValue(val)
  }

  setSelectedNodes() {
    console.log(this.form.controls['contentTree'].value, this.treeState);
  }

  getNodes() {
    this.search = false;
    let params = `?noPagination=true&ordering=level&level=0&`;
    this.service.getVPShareElements(params).then(cards => {
      this.nodes = cards;
      this.nodes = this.nodes.filter(node => !node.isHidden);
    });
    if (this.form.controls['contentTree'].value) {
      setTimeout(() => {
        this.setSelectedNodes();
      }, 100);
    }
  }

  getChildNodes(level, id) {
    this.search = false;
    let params = `?noPagination=true&ordering=level&level=${level}${id === 0 ? '' : `&parent=${id}`}`;
    return this.service.getVPShareElements(params).then(cards => {
      return cards;
    })
  }
}