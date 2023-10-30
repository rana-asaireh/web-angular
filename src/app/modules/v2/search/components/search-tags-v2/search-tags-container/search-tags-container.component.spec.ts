import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SearchTagsContainerComponent } from './search-tags-container.component';

describe('SearchTagsContainerComponent', () => {
	let component: SearchTagsContainerComponent;
	let fixture: ComponentFixture<SearchTagsContainerComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [SearchTagsContainerComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(SearchTagsContainerComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
