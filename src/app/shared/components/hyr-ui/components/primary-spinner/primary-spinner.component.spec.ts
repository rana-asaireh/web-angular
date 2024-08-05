/* tslint:disable:no-unused-variable */
import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { PrimarySpinnerComponent } from './primary-spinner.component';

describe('PrimarySpinnerComponent', () => {
	let component: PrimarySpinnerComponent;
	let fixture: ComponentFixture<PrimarySpinnerComponent>;

	beforeEach(async(() => {
		TestBed.configureTestingModule({
			declarations: [PrimarySpinnerComponent],
		}).compileComponents();
	}));

	beforeEach(() => {
		fixture = TestBed.createComponent(PrimarySpinnerComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
