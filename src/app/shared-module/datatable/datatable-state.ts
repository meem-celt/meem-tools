export class DatatableState {
    public static getLoadingState(title, searchStateWord, dataTableHeightClass?) {
        let extra = '';
        if (title) {
            extra = `
            <div class="d-flex flex-column justify-content-center  align-items-center mt-5">
                <span class="sbh-20 d-color">${searchStateWord} your ${this.getPluralForm(title)}</span>
                <span class="message t-12 d-color mt-2 op5">This may take a moment.</span>
                <span class="message t-12 d-color mt-2 op5">Please stay connected.</span>
            </div>
            `
        }
        return `
            <div class="d-flex justify-content-center align-items-center h-100 ${dataTableHeightClass ? dataTableHeightClass : ''}">
                <div class="d-flex flex-column justify-content-center  align-items-center" >
                    <div class="spinner-border" style="" role="status">
                        <span class="sr-only"></span>
                    </div>
                    ${extra}
                </div>
            </div>
        `
    }

    public static getPluralForm(title) {
        switch (title) {
            case 'Agency':
                return 'agencies';
            case 'Master Agency':
                return 'master agencies';
            default:
                return title.toLowerCase() + 's';
        }
    }

    public static getEmptyState(title, isCreateButton?: Boolean, isTabInSidePane?: Boolean, noEntities?: boolean) {
        if(isCreateButton) {
            // In case the class of the create button is changed, change in datatable component createEntity function as well
            return `
            <img src="./assets/images/empty-state.svg" class="p-3">
            <div class="text p-3 w-25">
                <div class="sbh-20 d-color">Get Started!</div>
                <div class="message t-12 d-color mt-2 text-nowrap op5">Set the ball rolling by creating a new <span class="text-lowercase">${title}</span></div>
                <div class="isButtonClick btn btn-primary btn-md mt-3 rounded sbh-14 text-nowrap p-2">Create ${title}</div>
            </div>
        `;
        } else if(noEntities) {
            return `
            <img src="./assets/images/empty-state.svg" class="p-3">
            <div class="text p-3 w-25">
                <div class="sbh-20 d-color ${isTabInSidePane ? 'text-wrap' : 'text-nowrap'}"><span>${title}</span> Not created</div>
            </div>
        `;
        } else {
            return `
            <img src="./assets/images/empty-state.svg" class="p-3">
            <div class="text p-3 w-25">
                <div class="sbh-20 d-color">Get Started!</div>
                <div class="message t-12 d-color mt-2 ${isTabInSidePane ? 'text-wrap' : 'text-nowrap'} op5">Set the ball rolling by creating a new <span class="text-lowercase">${title}</span></div>
            </div>
        `;
        }
    }

    public static getEmptyStateSearch() {
        return `
            <img src="./assets/images/search-empty-state.svg" class="p-3">
            <div class="text p-3 w-25">
                <div class="sbh-20 d-color">No results found!</div>
                <div class="message t-12 d-color mt-2 op5">Looks like there are no entries matching your keyword. Retry
                    using another keyword</div>
            </div>
        `;
    }
}