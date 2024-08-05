/* tslint:disable:no-unused-variable */
import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { InfoSectionCardComponent } from './info-section-card.component';

describe('InfoSectionCardComponent', () => {
	let component: InfoSectionCardComponent;
	let fixture: ComponentFixture<InfoSectionCardComponent>;

	beforeEach(async(() => {
		TestBed.configureTestingModule({
			declarations: [InfoSectionCardComponent],
		}).compileComponents();
	}));

	beforeEach(() => {
		fixture = TestBed.createComponent(InfoSectionCardComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
