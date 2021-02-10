import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LeftSideFilterComponent } from './left-side-filter.component';

describe('LeftSideFilterComponent', () => {
	let component: LeftSideFilterComponent;
	let fixture: ComponentFixture<LeftSideFilterComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [LeftSideFilterComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(LeftSideFilterComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
