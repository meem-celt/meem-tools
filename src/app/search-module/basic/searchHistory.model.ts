export class SerachValue {
    id: number = null;
    name: string = null;
    logoImage: string = null;
}

export class SearchHistory {
    content_type: string;
    value: SerachValue;
    constructor(options: {
        content_type?: string,
        value?: SerachValue
      } = {}) {
          this.content_type = options.content_type || null;
          this.value = options.value || new SerachValue();
      }
    
}
