import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CompanySizesComponent } from './company-sizes.component';

describe('CompanySizesComponent', () => {
	let component: CompanySizesComponent;
	let fixture: ComponentFixture<CompanySizesComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [CompanySizesComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(CompanySizesComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
