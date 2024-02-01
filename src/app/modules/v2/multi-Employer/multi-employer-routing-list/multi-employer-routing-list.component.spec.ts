import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MultiEmployerRoutingListComponent } from './multi-employer-routing-list.component';

describe('MultiEmployerRoutingListComponent', () => {
	let component: MultiEmployerRoutingListComponent;
	let fixture: ComponentFixture<MultiEmployerRoutingListComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [MultiEmployerRoutingListComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(MultiEmployerRoutingListComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
