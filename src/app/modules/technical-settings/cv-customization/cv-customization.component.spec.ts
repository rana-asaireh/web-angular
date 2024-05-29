import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CvCustomizationComponent } from './cv-customization.component';

describe('CvCustomizationComponent', () => {
	let component: CvCustomizationComponent;
	let fixture: ComponentFixture<CvCustomizationComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [CvCustomizationComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(CvCustomizationComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
