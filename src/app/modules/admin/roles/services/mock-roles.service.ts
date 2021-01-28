import { Observable, of } from 'rxjs';
import { RolesService } from './roles.service';
export class MockRolesService extends RolesService{
	get(filter: {}): Observable<any> {
        return of({
            "docs": [
                {
                    "permissions": [
                        "5ffd7a75dfbe21006e5039a3",
                        "5ffd7a75dfbe21006e5039a4",
                        "5ffd7a75dfbe21006e5039a5",
                        "5ffd7a75dfbe21006e5039a6",
                        "5ffd7a75dfbe21006e5039a7",
                        "5ffd7a75dfbe21006e5039a8"
                    ],
                    "deleted": false,
                    "_id": "5ffd7a75dfbe21006e5039a9",
                    "name": "super_admin",
                    "createdAt": "2021-01-12T10:31:17.465Z",
                    "updatedAt": "2021-01-24T12:38:18.894Z",
                    "__v": 0,
                    "deletedAt": "2021-01-24T12:38:18.893Z"
                }
            ],
            "totalDocs": 1,
            "limit": 10,
            "totalPages": 1,
            "page": 1,
            "pagingCounter": 1,
            "hasPrevPage": false,
            "hasNextPage": false,
            "prevPage": null,
            "nextPage": null
        })
    }
}
