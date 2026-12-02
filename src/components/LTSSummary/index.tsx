/**
 * Copyright (c) Moodle Pty Ltd.
 *
 * Moodle is free software: you can redistribute it and/or modify
 * it under the terms of the GNU General Public License as published by
 * the Free Software Foundation, either version 3 of the License, or
 * (at your option) any later version.
 *
 * Moodle is distributed in the hope that it will be useful,
 * but WITHOUT ANY WARRANTY; without even the implied warranty of
 * MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
 * GNU General Public License for more details.
 *
 * You should have received a copy of the GNU General Public License
 * along with Moodle.  If not, see <http://www.gnu.org/licenses/>.
 */

import React from 'react';
import { getAllVersions, getReleaseStatus } from '@site/src/utils/SupportedReleases';

export default function LTSSummary(): JSX.Element {
    const releases = getAllVersions()
        .filter((version) => version.isLTS && !version.hidden && !version.isExperimental)
        .sort((a, b) => new Date(a.releaseDate).getTime() - new Date(b.releaseDate).getTime());
    const current = releases.filter((version) => getReleaseStatus(version) === 'current').pop();
    const next = releases.find((version) => getReleaseStatus(version) === 'future');

    if (!current && !next) {
        return null;
    }

    return (
        <p>
            {current && (
                <>
                    The most recent
                    {' '}
                    <a href="https://en.wikipedia.org/wiki/Long-term_support">long-term support release (LTS)</a>
                    {' '}
                    version is Moodle
                    {' '}
                    {current.name}
                    .
                </>
            )}
            {current && next && ' '}
            {next && (
                <>
                    The next
                    {' '}
                    {current ? 'LTS' : (
                        <a href="https://en.wikipedia.org/wiki/Long-term_support">long-term support release (LTS)</a>
                    )}
                    {' '}
                    version will be Moodle
                    {' '}
                    {next.name}
                    .
                </>
            )}
        </p>
    );
}
