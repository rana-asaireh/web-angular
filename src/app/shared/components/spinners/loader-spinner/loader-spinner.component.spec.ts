import { ComponentFixture, TestBed } from '@angular/core/testing';

import { loaderSpinnerComponent } from './loader-spinner.component';

describe('loaderSpinnerComponent', () => {
	let component: loaderSpinnerComponent;
	let fixture: ComponentFixture<loaderSpinnerComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [loaderSpinnerComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(loaderSpinnerComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
