import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EducationsFormComponent } from './educations-form.component';

describe('EducationsFormComponent', () => {
	let component: EducationsFormComponent;
	let fixture: ComponentFixture<EducationsFormComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [EducationsFormComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(EducationsFormComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
