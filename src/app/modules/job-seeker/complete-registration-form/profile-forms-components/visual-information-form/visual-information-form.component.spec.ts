import { ComponentFixture, TestBed } from '@angular/core/testing';

import { VisualInformationFormComponent } from './visual-information-form.component';

describe('VisualInformationFormComponent', () => {
	let component: VisualInformationFormComponent;
	let fixture: ComponentFixture<VisualInformationFormComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [VisualInformationFormComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(VisualInformationFormComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
