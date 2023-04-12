import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MultiEmployerCompanyItemComponent } from './multi-employer-company-item.component';

describe('MultiEmployerCompanyItemComponent', () => {
	let component: MultiEmployerCompanyItemComponent;
	let fixture: ComponentFixture<MultiEmployerCompanyItemComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [MultiEmployerCompanyItemComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(MultiEmployerCompanyItemComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
