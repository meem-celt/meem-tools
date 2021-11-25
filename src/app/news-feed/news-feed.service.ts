import { Injectable } from '@angular/core';

import { HttpClientService } from '../_services/http-client.service';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class NewsFeedService {

  constructor(private http: HttpClient,
    private cacheHttp: HttpClientService) { }

    private headers = new HttpHeaders({
      'Content-Type': 'application/json; charset=utf-8',
      'Accept': 'application/json, text/plain'
    });
  
  getNewsFeeds(endPoint,id,page,pagesize,searchedWord){
    return this.http.get('https://api-end-point.herokuapp.com/'+endPoint+'.php?start_index='+page+'&feed_count='+pagesize+'&name='+id+'&keyword='+searchedWord+'');
  }
  
  getClient(id, type) {
    if(id && type){
      const url = "https://sprint-stage.voiro.com/core/"+type+"/"+id+"/?fields=id,name,logoImage,tags&depth=1";
      return this.http.get(url,  { headers: this.headers });
    }
  }
}
