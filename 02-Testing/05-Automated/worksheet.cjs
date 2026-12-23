// Actions follow the catalog IDs. Inputs and expected values stay with the executable cases.
const actions=`Request the guest diagram with a valid signature, then change the snapshot ID or expiry and repeat.
Clear the local analysis, reopen the guest scorecard and request regeneration.
Submit each administrative reason code and text pair to the reason validator.
Mask the test email and compare the displayed name and domain with the original.
Pass a diagnostic containing source text through the job payload filter.
Export each formula-like value as a CSV field and inspect its leading characters.
Evaluate the job flags and queue health at the configured cutoffs.
Format repository labels and check request limits for repeated requests.
Generate the wiki from the layered fixture and inspect Markdown links.
Group parallel links and inspect the evidence retained on the merged relationship.
Build the route view above the file limit and locate both interface and API stages.
Follow the dependency chain through later tiers in the large fixture.
Run the supported view builders against their matching fixtures.
Render the same evidence three times and compare SVG bytes and source references.
Render the large graph and inspect the visible truncation notice.
Compare the compatible pair, then repeat with different extraction versions.
Try exporting output containing the synthetic secret marker.
Build a class diagram and inspect inheritance and composition symbols in Mermaid.
Generate the entity view and check the many end and folder groups.
Trace the route across service calls to its entity in the generated view.
Evaluate alert triggers with one checkpoint and with multiple checkpoints.
Enable alerts, omit each required field in turn and validate the configuration.
Validate the administrator’s SMTP configuration against the mail settings schema.
Calculate the score without the unavailable ratios and inspect the active weights.
Evaluate the scorecard with all ten measurements in their healthy ranges.
Calculate the score and grade for the moderately degraded repository.
Apply the worst fixture and inspect the grade and lower score limit.
Evaluate a project below the file cutoff and inspect how modularity affects the weights.
Calculate the violation percentage with a weighted ratio above one.
Format diagnostic logs and export data, then search both outputs for the marker.
Validate the weak password and repeat with an input over the byte limit.
Pass the compliant test password through the password validator.
Validate the malformed email in the signup form schema.
Validate the reserved handle and repeat with invalid characters.
Submit the lowercase handle to the username validator.
Validate every supported category and repeat with an unknown category.
Validate a profile with an insecure URL, then repeat with an oversized biography.
Normalize repeated skills and then pass a list above the limit.
Validate the external return URL before redirecting after sign-in.
Send the synthetic credential fields through the log sanitizer.
Parse each GitHub URL and compare its owner and repository with the canonical pair.
Submit each unsupported URL to the repository intake validator.
Decrypt a valid token, then change the encrypted data or associated context and retry.
Verify the OAuth callback with the wrong user and then with mismatched state.
Classify each GitHub response code and compare its error category and retry behavior.
Inspect package metadata in each fixture and evaluate stack eligibility.
Apply the archive filter to each oversized and excluded entry.
Format the worker error and inspect the output for unmasked private fields.
Format the parser failure and inspect whether the raw message survives.
Filter the stack trace and inspect which frames remain.
Resolve the aliases and count nested functions in the scoped workspace fixture.
Match the route paths and inspect static precedence and optional segments.
Calculate depth on the condensed graph and inspect the effect of type-only edges.
Compute line counts and maintainability and compare with the reference values.
Run source discovery and inspect aliases, routers, test files and inferred type imports.
Run cycle detection separately on runtime and type-only relationships.
Parse each schema fixture and inspect extracted entities.
Scan the source tree and inspect exclusions and errors for the broken file.
Repeat metric extraction and compare the complexity and hygiene outputs.
Trace server reads and action bindings and inspect forbidden client imports.
Run composition inference with each policy and compare the resulting relationships.
Analyze the local connection pool and the client exported by a library separately.
Follow each barrel re-export and inspect cycle findings and hop provenance.
Build the dependency graph and inspect edge types, unresolved references and feature widths.
Export the same graph three times, compare hashes and validate the altered artifact.
Compare both revisions and repeat with incompatible snapshots.
Generate the repository report and inspect the binary header and scorecard contents.
Scan the synthetic fixtures and inspect findings without displaying raw secret values.
Scan the mixed examples and distinguish real findings from paths and dummy text.
Scan template credentials and compare them with the real-pattern control.`.split('\n')
const browser=[
['Open the landing page in a signed-out session.','Clear the GitHub URL and submit the form.','Inspect /explore for the public repository action and absence of a repo parameter.'],
['Start a fresh browser session without signing in.','Navigate directly to /repositories.','Check the final URL and look for the email field.'],
['Use a new session with no authentication cookie.','POST an empty JSON object to /api/repositories/import without following redirects.','Record the HTTP status and JSON error code.'],
['Sign in with the test user account.','Open /repositories.','Inspect the page heading and the Show archived link.'],
['Sign in and open /repositories.','Select Show archived and check for archived=1 in the URL.','Select Hide archived and check that the parameter disappears.'],
['Sign in and open a completed analysis from the repository list.','Open metrics and record the analysis ID and a visible metric.','Open diagrams and compare the analysis ID with the metrics page.'],
['Sign in using an administrator test account.','Open the operations center.','Inspect the job monitor.'],
['Open an isolated browser context and switch it offline.','Attempt to load /repositories and record the network error.','Restore connectivity before closing the context.']
]
const plans=[
['Load the approved checkpoint and classify the reference graph.','Submit the modified graph to the model input validator.','Request classification of the empty graph.','Request classification while the inference stub is unavailable.'],
['Follow the cycle citation to the underlying graph.','Request recommendations for the control graph.','Generate the ranked findings twice and compare the cutoff.','Open explanations after the prediction completes.'],
['Extract technologies from the manifest and inspect source links.','Calculate the selected author’s skills for this file.','Open the skill assessment without attributable commits.','Refresh the profile and inspect the saved evidence after the error.'],
['Compare the two snapshots, then reverse their order.','Try to start a comparison across the two versions.','Calculate deltas for all shared metrics.','Open the restricted comparison after access changes.'],
['Refresh the student and developer rankings.','Open the permitted ranking as the recruiter and search for that account.','Refresh the leaderboard twice and compare tied positions.','Refresh publication eligibility while consent is unavailable.'],
['Aggregate participants by university and inspect both totals.','Search for this student in university discovery.','Open the selected university’s aggregate report.','Switch universities and inspect the displayed cohort after timeout.'],
['Generate the report and inspect its sections and revision ID.','Send the question to the assistant and inspect its supporting evidence.','Attempt to generate a report with every section disabled.','Send the request while the provider is unavailable.']]
module.exports=function worksheet(r){
 const k=Number(r.id.slice(1)), [kind]=r.id
 let steps,meaning='',input=r.input
 if(r.planned){
  if(kind==='P')steps=['Prepare the staging fixture. '+input,plans[r.num-6][Number(r.id.slice(-1))-1],'Record the displayed response and any changes to stored data.']
  else steps=r.description.split(/\n/).map(l=>l.replace(/^\d+\.\s*/,'')).filter(Boolean)
 }else if(kind==='F')steps=browser[k-1]
 else if(kind==='A')steps=['Open '+r.file+' and locate the named test. Prepare its fixture using the stated input.',actions[k-1],'Compare the observed behavior with the expected result and record any failed assertion.']
 else if(kind==='U'){
  if(k<=3){
   input=['"// note\\r\\n\\r\\nlet a = 1;\\r\\n"','""','"// a\\n// b"'][k-1]
   steps=['Create a source string using the exact line breaks shown in the test data.','Pass the string to computeLocMetrics.','Read loc, sloc, commentLines and blankLines in that order.']
   meaning=['physical lines','executable lines','comment lines','blank lines']
  }else{
   steps=['Create files '+(k<=9?'a, b and c':'a through d')+' with a as the entry point.','Add the directed imports in the test data. Preserve dynamic and type-only markers.','Call computeImportGraphMetrics and inspect '+(k<=9?'cycle count, fan-out, fan-in and depth.':'the number of cycles.')]
   meaning=k<=9?['cycles','fan-out of a','fan-in of b','depth of c (null means unreachable)']:'Cycle count'
  }
 }else if(kind==='B'){
  steps=['Set the input value and scoring thresholds shown in the test data.',k<=6?'Call scoreLowerIsBetter with the healthy and poor thresholds.':k<=11?'Call scoreHigherIsBetter with the healthy and poor thresholds.':'Calculate both lower-is-better and higher-is-better scores in that order.','Compare the returned score with the reference, including rounding and limits.']
  meaning=k>=12?['lower-is-better','higher-is-better']:'Metric subscore'
 }else if(kind==='I'){
  steps=k===1?['Analyze the f03-cycles fixture.','Locate the runtime cycle and the SM-CYCLE finding.','Compare the file identifiers in the finding with the graph.']:k===7?['Analyze f18-relationships and obtain the compressed graph export.','Decompress the payload and parse the JSON.','Check vector lengths, node alignment and finite row values.']:['Analyze f18-relationships and copy the resulting dependency graph.',k===2?'Leave the graph unchanged.':r.input.split('. ').at(-1),'Run validateGraphIntegrity and record acceptance or the validation error.']
  if(k===7)meaning=['node features','repository features','node rows align','all row values finite']
 }
 if(!steps?.length||steps.some(x=>!x))throw Error('Missing procedure for '+r.id)
 if(Array.isArray(meaning)){const values=JSON.parse(r.expected);meaning=meaning.map((label,i)=>label+' = '+values[i]).join(' · ')}
 else if(meaning)meaning+=' = '+r.expected
 return {steps,input,meaning,post:r.planned?'Record staging evidence and restore the original fixture.':kind==='F'?'Close the isolated browser session. Keep the execution evidence.':'Retain the assertion result and discard temporary test data.'}
}
