import { Component, Input, OnInit } from '@angular/core';
import { BurgerMenuModel } from '@shared/models/burger-menu.model';

@Component({
	selector: 'hyr-burger-menu',
	templateUrl: './burger-menu.component.html',
	styleUrls: ['./burger-menu.component.scss'],
})
export class BurgerMenuComponent implements OnInit {
	@Input() hideClass = 'd-md-none';
	@Input() menuData: string | BurgerMenuModel[] = '';
	public isCollapsed = true;
	linksData!: BurgerMenuModel[];

	constructor() {}

	ngOnInit(): void {
		this.generateCarouselObject();
	}

	/*
	 * @params: json as string
	 * @output: parsed json
	 * convert string as json into parsed json
	 * */
	generateCarouselObject(): void {
		if (this.menuData && typeof this.menuData === 'string') {
			this.linksData = JSON.parse(String(this.menuData.split('\\n').join('').split("'").join('')));
		}
	}
}
