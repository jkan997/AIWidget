npm --prefix AIWidget-ui run build
echo Building UI
cp ./AIWidget-ui/dist/* /Users/jakaniew/git/Private/ShareMapTraveller/ShareMapTraveller-fb/js/lib/aiwn
echo Deploying BACKEND
cp -r ./AIWidget-backend/* /Users/jakaniew/git/Private/ShareMapTraveller/ShareMapTraveller-node/aiwn/