import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CompanyClassificationsComponent } from './company-classifications.component';

describe('CompanyClassificationsComponent', () => {
	let component: CompanyClassificationsComponent;
	let fixture: ComponentFixture<CompanyClassificationsComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [CompanyClassificationsComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(CompanyClassificationsComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
