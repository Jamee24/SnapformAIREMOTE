import { Component, OnInit } from '@angular/core';
import { FETCH_LOCATIONS } from '../graphQL/queries';

@Component({
  selector: 'app-survey-header',
  templateUrl: './survey-header.component.html',
  styleUrls: ['./survey-header.component.scss'],
})
export class SurveyHeaderComponent implements OnInit {

  apiGatewayUrl!: any;
  tenantId!: any;
  token!: any;
  locationsList: any[] = [];
  name: string = "";
  phoneNumber: string = "";
  address: string = "";
  tenantName: string | null = ""

  ngOnInit() {
    this.apiGatewayUrl = localStorage.getItem('apiGatewayUrl');
    this.tenantId = localStorage.getItem('tenantId');
    this.token = localStorage.getItem('token');
    this.tenantName = localStorage.getItem('tenantName')
    if(localStorage.getItem('manualLogin') === 'true') {
      this.loadLocationsManual()
    } else {
      this.getAttorneyByFetch();
    }
  }

  async loadLocationsManual() {
    const tenantId = localStorage.getItem('tenantId');
    const response = await fetch(this.apiGatewayUrl, {
      method: 'POST',
      headers: {
        'content-type': 'application/json', tenantId: this.tenantId, Authorization: "Bearer " + this.token
      },
      body: JSON.stringify({
        query: `query {
          locationList2(id: "${tenantId}") {
            address
            zipCode
            city
            state
            isPrimaryAddress
            locationName
            firmLocationId
            phoneNumber
            isActive
          }
        }`
      })
    })
    const rsponseBody = await response.json();
    this.locationsList = rsponseBody.data.locationList2;
    this.locationsList.map((location: any) => {
      if(location.isPrimaryAddress === true) {
        this.name = location.locationName;
        if(location.phoneNumber) {
          this.phoneNumber = this.formatPhoneNumber(location.phoneNumber);
        }
        this.address = location.address;
      }
    });
  }

  public async getAttorneyByFetch() {
    const response = await fetch(this.apiGatewayUrl, {
      method: 'POST',
      headers: {
        'content-type': 'application/json', tenantId: this.tenantId, Authorization: "Bearer " + this.token
      },
      body: JSON.stringify({
        query: FETCH_LOCATIONS
      })
    })
    const rsponseBody = await response.json();
    this.locationsList = rsponseBody.data.locationList;
    this.locationsList.map((location: any) => {
      if(location.isPrimary === true) {
        this.name = location.siteName;
        if(location.phoneNumber) {
          this.phoneNumber = this.formatPhoneNumber(location.phoneNumber);
        }
        this.address = this.formatAddress(location.streetAddress, location.city, location.state, location.country, location.zipCode);
      }
    });
  }

  formatAddress(streetAddress?: string, city?: string, state?: string, country?: string, zipCode?: string): string {
    const parts: string[] = [];
    if (streetAddress) parts.push(streetAddress);
    if (city) parts.push(city);
    if (state) parts.push(state);
    if (country) parts.push(country);
    if (zipCode) parts.push(zipCode);
    return parts.join(', ');
  }

  formatPhoneNumber(phoneNumber: string): string {
    const cleaned = phoneNumber.replace(/\D/g, '');
    if (cleaned.length !== 10) {
      throw new Error('Invalid phone number. It must contain exactly 10 digits.');
    }
    const areaCode = cleaned.slice(0, 3);
    const centralOfficeCode = cleaned.slice(3, 6);
    const lineNumber = cleaned.slice(6);
    return `(${areaCode}) ${centralOfficeCode}-${lineNumber}`;
  }  

}