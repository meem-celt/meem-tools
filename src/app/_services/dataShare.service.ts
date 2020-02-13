import {BehaviorSubject} from "rxjs"

export class DataShareService {
    private toggleAdd = new BehaviorSubject<{}>({'isOpened': false, 'activeURL': ''});
    private toggleEditPane = new BehaviorSubject<{}>({'isOpened': false, 'activeURL': ''});
    private toggleEditPencilTopHeader = new BehaviorSubject<boolean>(false);
    private toggleIsPaneClosedable = new BehaviorSubject<boolean>(true);

    toggleAddState(state) {
        this.toggleAdd.next(state);
    }

    getToggleAddState() {
        return this.toggleAdd.asObservable();
    }
    toggleEditPaneState(state) {
        this.toggleEditPane.next(state);
    }
    getToggleEditPaneState() {
        return this.toggleEditPane.asObservable();
    }
    toggleEditPencilTopHeaderState(state) {
        this.toggleEditPencilTopHeader.next(state);
    }

    getToggleEditPencilTopHeaderState() {
        return this.toggleEditPencilTopHeader.asObservable();
    }

    toggleIsDirectiveClose(state) {
        this.toggleIsPaneClosedable.next(state);
    }

    getToggleIsDirectiveClose() {
        return this.toggleIsPaneClosedable.asObservable();
    }
}
