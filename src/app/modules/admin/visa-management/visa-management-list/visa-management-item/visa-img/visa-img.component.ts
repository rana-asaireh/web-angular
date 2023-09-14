import { Component, Input, OnInit } from '@angular/core';

@Component({
	selector: 'hyr-visa-img',
	templateUrl: './visa-img.component.html',
	styleUrls: ['./visa-img.component.scss'],
})
export class VisaImgComponent implements OnInit {
	@Input() isVisaItem = false;
	primaryColor = '';

	ngOnInit(): void {
		console.log(this.isVisaItem);
		this.primaryColor = getComputedStyle(document.documentElement).getPropertyValue('--primary');
	}
}
